import { createClient, type RedisClientType } from "redis";
import type { CollaborationRole, InviteClaims } from "@signal-foundry/collab";
import type { MembershipDirectory, MembershipRecord, RoomRecord } from "./membership.js";
import {
  EMPTY_MEMBERSHIP_STATE,
  parseMembershipState,
  type PersistedMembershipState,
} from "./fileMembership.js";

type RedisClient = RedisClientType;

export type RedisMembershipDirectoryOptions = Readonly<{
  url: string;
  key?: string;
  maxStateBytes?: number;
  maxAttempts?: number;
  onError?: (error: unknown) => void;
}>;

const DEFAULT_MAX_STATE_BYTES = 1 * 1024 * 1024;
const DEFAULT_MAX_ATTEMPTS = 8;

function encodeState(state: PersistedMembershipState): string {
  return `${JSON.stringify(state)}\n`;
}

/** Shared membership storage with optimistic Redis transactions across instances. */
export class RedisMembershipDirectory implements MembershipDirectory {
  private readonly key: string;
  private readonly maxStateBytes: number;
  private readonly maxAttempts: number;
  private readonly client: RedisClient;
  private queue: Promise<void> = Promise.resolve();
  private connected = true;

  private constructor(options: RedisMembershipDirectoryOptions, client: RedisClient) {
    this.key = options.key ?? "signal-foundry:collaboration:memberships:v3";
    this.maxStateBytes = options.maxStateBytes ?? DEFAULT_MAX_STATE_BYTES;
    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    this.client = client;
  }

  static async connect(
    options: RedisMembershipDirectoryOptions,
  ): Promise<RedisMembershipDirectory> {
    if (!options.url) throw new Error("COLLAB_REDIS_URL is required for Redis membership storage");
    if (
      !Number.isSafeInteger(options.maxStateBytes ?? DEFAULT_MAX_STATE_BYTES) ||
      (options.maxStateBytes ?? DEFAULT_MAX_STATE_BYTES) < 1_024
    ) {
      throw new Error("invalid Redis membership state limit");
    }
    const client = createClient({ url: options.url }) as RedisClient;
    client.on("error", (error) => options.onError?.(error));
    await client.connect();
    return new RedisMembershipDirectory(options, client);
  }

  private async readState(): Promise<PersistedMembershipState> {
    const raw = await this.client.get(this.key);
    if (raw === null) return structuredClone(EMPTY_MEMBERSHIP_STATE);
    return parseMembershipState(JSON.parse(raw));
  }

  private async mutate<T>(operation: (state: PersistedMembershipState) => T): Promise<T> {
    let result!: T;
    const next = this.queue.then(async () => {
      for (let attempt = 0; attempt < this.maxAttempts; attempt += 1) {
        await this.client.watch(this.key);
        try {
          const state = await this.readState();
          result = operation(state);
          const encoded = encodeState(state);
          if (Buffer.byteLength(encoded) > this.maxStateBytes) {
            throw new Error("membership_state_too_large");
          }
          const committed = await this.client.multi().set(this.key, encoded).exec();
          if (committed !== null) return result;
        } catch (error) {
          await this.client.unwatch();
          throw error;
        }
      }
      throw new Error("membership_state_conflict");
    });
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    await next;
    return result;
  }

  async createRoom(
    roomId: string,
    ownerUserId: string,
    initializationId: string,
  ): Promise<MembershipRecord | null> {
    return this.mutate((state) => {
      if (
        state.rooms.some((room) => room.roomId === roomId) ||
        state.memberships.some((membership) => membership.roomId === roomId)
      )
        return null;
      state.rooms.push({ roomId, initializationId, initialized: false });
      return this.upsertMembership(state, roomId, ownerUserId, "owner");
    });
  }

  async getRoom(roomId: string): Promise<RoomRecord | null> {
    await this.queue;
    return (await this.readState()).rooms.find((room) => room.roomId === roomId) ?? null;
  }

  async markRoomInitialized(roomId: string, initializationId: string): Promise<boolean> {
    return this.mutate((state) => {
      const room = state.rooms.find((candidate) => candidate.roomId === roomId);
      if (!room || room.initializationId !== initializationId || room.initialized) return false;
      room.initialized = true;
      return true;
    });
  }

  async getMembership(roomId: string, userId: string): Promise<MembershipRecord | null> {
    await this.queue;
    return (
      (await this.readState()).memberships.find(
        (membership) => membership.roomId === roomId && membership.userId === userId,
      ) ?? null
    );
  }

  async setMembership(
    roomId: string,
    userId: string,
    role: CollaborationRole,
  ): Promise<MembershipRecord> {
    return this.mutate((state) => this.upsertMembership(state, roomId, userId, role));
  }

  private upsertMembership(
    state: PersistedMembershipState,
    roomId: string,
    userId: string,
    role: CollaborationRole,
  ): MembershipRecord {
    const index = state.memberships.findIndex(
      (membership) => membership.roomId === roomId && membership.userId === userId,
    );
    const previous = index >= 0 ? state.memberships[index] : undefined;
    const membership: MembershipRecord = {
      roomId,
      userId,
      role,
      revokedAt: null,
      revision: (previous?.revision ?? 0) + 1,
    };
    if (index >= 0) state.memberships[index] = membership;
    else state.memberships.push(membership);
    return membership;
  }

  async revokeMembership(roomId: string, userId: string, revokedAt: number): Promise<void> {
    await this.mutate((state) => {
      const membership = state.memberships.find(
        (candidate) => candidate.roomId === roomId && candidate.userId === userId,
      );
      if (membership) {
        membership.revokedAt = revokedAt;
        membership.revision += 1;
      }
    });
  }

  async listMemberships(roomId: string): Promise<MembershipRecord[]> {
    await this.queue;
    return (await this.readState()).memberships.filter(
      (membership) => membership.roomId === roomId,
    );
  }

  async registerInvite(claims: InviteClaims): Promise<void> {
    await this.mutate((state) => {
      if (state.invites.some((invite) => invite.inviteId === claims.inviteId)) {
        throw new Error("invite_id_collision");
      }
      state.invites.push({ ...claims, status: "active" });
    });
  }

  async revokeInvite(roomId: string, inviteId: string): Promise<boolean> {
    return this.mutate((state) => {
      const invite = state.invites.find((candidate) => candidate.inviteId === inviteId);
      if (!invite || invite.roomId !== roomId || invite.status !== "active") return false;
      invite.status = "revoked";
      return true;
    });
  }

  async consumeInviteAndSetMembership(
    claims: InviteClaims,
    userId: string,
  ): Promise<MembershipRecord | null> {
    return this.mutate((state) => {
      const invite = state.invites.find((candidate) => candidate.inviteId === claims.inviteId);
      if (
        !invite ||
        invite.status !== "active" ||
        invite.roomId !== claims.roomId ||
        invite.invitedByUserId !== claims.invitedByUserId ||
        invite.role !== claims.role ||
        invite.expiresAt !== claims.expiresAt
      )
        return null;
      const membership = this.upsertMembership(state, claims.roomId, userId, claims.role);
      invite.status = "consumed";
      return membership;
    });
  }

  async close(): Promise<void> {
    if (!this.connected) return;
    this.connected = false;
    await this.queue;
    await this.client.quit();
  }
}

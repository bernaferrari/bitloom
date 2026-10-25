import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { CollaborationRole, InviteClaims } from "@signal-foundry/collab";
import {
  inviteAdmits,
  spendInvite,
  type InviteRecord,
  type MembershipDirectory,
  type MembershipRecord,
  type RoomRecord,
} from "./membership.js";

export type StoredInvite = {
  inviteId: string;
  roomId: string | null;
  invitedByUserId: string | null;
  role: "editor" | "viewer" | null;
  issuedAt: number | null;
  expiresAt: number | null;
  status: "active" | "revoked" | "consumed";
  reusable?: true;
  uses?: number;
};

export type PersistedMembershipState = {
  version: 3;
  memberships: MembershipRecord[];
  invites: StoredInvite[];
  rooms: RoomRecord[];
};

export const EMPTY_MEMBERSHIP_STATE: PersistedMembershipState = {
  version: 3,
  memberships: [],
  invites: [],
  rooms: [],
};

function isRole(value: unknown): value is CollaborationRole {
  return value === "owner" || value === "editor" || value === "viewer";
}

function parseMemberships(value: unknown): MembershipRecord[] {
  if (!Array.isArray(value)) throw new Error("membership_store_invalid");
  return value.map((membership) => {
    if (typeof membership !== "object" || membership === null || Array.isArray(membership)) {
      throw new Error("membership_store_invalid");
    }
    const candidate = membership as Record<string, unknown>;
    if (
      typeof candidate.roomId !== "string" ||
      typeof candidate.userId !== "string" ||
      !isRole(candidate.role) ||
      (candidate.revokedAt !== null && typeof candidate.revokedAt !== "number") ||
      !Number.isSafeInteger(candidate.revision) ||
      Number(candidate.revision) < 1
    ) {
      throw new Error("membership_store_invalid");
    }
    return candidate as MembershipRecord;
  });
}

export function parseMembershipState(value: unknown): PersistedMembershipState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("membership_store_invalid");
  }
  const record = value as Record<string, unknown>;
  const memberships = parseMemberships(record.memberships);
  if (record.version === 1 && Array.isArray(record.revokedInviteIds)) {
    const invites = record.revokedInviteIds.map((inviteId): StoredInvite => {
      if (typeof inviteId !== "string" || !inviteId) throw new Error("membership_store_invalid");
      return {
        inviteId,
        roomId: null,
        invitedByUserId: null,
        role: null,
        issuedAt: null,
        expiresAt: null,
        status: "revoked",
      };
    });
    return { version: 3, memberships, invites, rooms: [] };
  }
  if ((record.version !== 2 && record.version !== 3) || !Array.isArray(record.invites)) {
    throw new Error("membership_store_invalid");
  }
  const invites = record.invites.map((invite): StoredInvite => {
    if (typeof invite !== "object" || invite === null || Array.isArray(invite)) {
      throw new Error("membership_store_invalid");
    }
    const candidate = invite as Record<string, unknown>;
    if (
      typeof candidate.inviteId !== "string" ||
      (candidate.roomId !== null && typeof candidate.roomId !== "string") ||
      (candidate.invitedByUserId !== null && typeof candidate.invitedByUserId !== "string") ||
      (candidate.role !== null && candidate.role !== "editor" && candidate.role !== "viewer") ||
      (candidate.issuedAt !== null && !Number.isSafeInteger(candidate.issuedAt)) ||
      (candidate.expiresAt !== null && !Number.isSafeInteger(candidate.expiresAt)) ||
      (candidate.status !== "active" &&
        candidate.status !== "revoked" &&
        candidate.status !== "consumed") ||
      (candidate.reusable !== undefined && candidate.reusable !== true) ||
      (candidate.uses !== undefined &&
        (!Number.isSafeInteger(candidate.uses) || Number(candidate.uses) < 0))
    ) {
      throw new Error("membership_store_invalid");
    }
    return candidate as StoredInvite;
  });
  const rooms = record.version === 2 ? [] : record.rooms;
  if (!Array.isArray(rooms)) throw new Error("membership_store_invalid");
  const parsedRooms = rooms.map((room): RoomRecord => {
    if (typeof room !== "object" || room === null || Array.isArray(room)) {
      throw new Error("membership_store_invalid");
    }
    const candidate = room as Record<string, unknown>;
    if (
      typeof candidate.roomId !== "string" ||
      typeof candidate.initializationId !== "string" ||
      typeof candidate.initialized !== "boolean" ||
      (candidate.createdAt !== undefined && !Number.isSafeInteger(candidate.createdAt))
    )
      throw new Error("membership_store_invalid");
    return candidate as RoomRecord;
  });
  return { version: 3, memberships, invites, rooms: parsedRooms };
}

/* Operations shared by the file and Redis directories: both persist this one state shape. */

export function createRoomInState(
  state: PersistedMembershipState,
  room: RoomRecord,
  upsert: () => MembershipRecord,
): MembershipRecord | null {
  if (
    state.rooms.some((candidate) => candidate.roomId === room.roomId) ||
    state.memberships.some((membership) => membership.roomId === room.roomId)
  )
    return null;
  state.rooms.push(room);
  return upsert();
}

export function deleteRoomInState(state: PersistedMembershipState, roomId: string): boolean {
  const existed = state.rooms.some((room) => room.roomId === roomId);
  state.rooms = state.rooms.filter((room) => room.roomId !== roomId);
  state.memberships = state.memberships.filter((membership) => membership.roomId !== roomId);
  state.invites = state.invites.filter((invite) => invite.roomId !== roomId);
  return existed;
}

/** Spend (or count a join on) the stored invite matching `claims`; false when it no longer admits them. */
export function spendInviteInState(state: PersistedMembershipState, claims: InviteClaims): boolean {
  const index = state.invites.findIndex((candidate) => candidate.inviteId === claims.inviteId);
  const invite = state.invites[index];
  if (!invite || !inviteAdmits(invite as InviteRecord, claims)) return false;
  state.invites[index] = spendInvite(invite as InviteRecord) as StoredInvite;
  return true;
}

export function roomRecord(roomId: string, initializationId: string, createdAt?: number): RoomRecord {
  return {
    roomId,
    initializationId,
    initialized: false,
    ...(createdAt !== undefined ? { createdAt } : {}),
  };
}

export type FileMembershipDirectoryOptions = { beforeCommit?: () => Promise<void> | void };

export class FileMembershipDirectory implements MembershipDirectory {
  private queue: Promise<void> = Promise.resolve();

  constructor(
    private readonly path: string,
    private readonly options: FileMembershipDirectoryOptions = {},
  ) {}

  private async readState(): Promise<PersistedMembershipState> {
    try {
      return parseMembershipState(JSON.parse(await readFile(this.path, "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return structuredClone(EMPTY_MEMBERSHIP_STATE);
      }
      throw error;
    }
  }

  private async writeState(state: PersistedMembershipState): Promise<void> {
    await this.options.beforeCommit?.();
    await mkdir(dirname(this.path), { recursive: true });
    const temporary = `${this.path}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(temporary, `${JSON.stringify(state)}\n`, { mode: 0o600 });
    await rename(temporary, this.path);
  }

  private async mutate<T>(operation: (state: PersistedMembershipState) => T): Promise<T> {
    let result!: T;
    const next = this.queue.then(async () => {
      const state = await this.readState();
      result = operation(state);
      await this.writeState(state);
    });
    this.queue = next.catch(() => undefined);
    await next;
    return result;
  }

  async createRoom(
    roomId: string,
    ownerUserId: string,
    initializationId: string,
    createdAt?: number,
  ): Promise<MembershipRecord | null> {
    return this.mutate((state) =>
      createRoomInState(state, roomRecord(roomId, initializationId, createdAt), () =>
        this.upsertMembership(state, roomId, ownerUserId, "owner"),
      ),
    );
  }

  async listRooms(): Promise<RoomRecord[]> {
    await this.queue;
    return (await this.readState()).rooms;
  }

  async deleteRoom(roomId: string): Promise<boolean> {
    return this.mutate((state) => deleteRoomInState(state, roomId));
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
    return this.mutate((state) =>
      spendInviteInState(state, claims)
        ? this.upsertMembership(state, claims.roomId, userId, claims.role)
        : null,
    );
  }
}

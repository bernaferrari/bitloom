import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { CollaborationRole } from "@signal-foundry/collab";
import type { MembershipDirectory, MembershipRecord } from "./membership.js";

type PersistedMembershipState = {
  version: 1;
  memberships: MembershipRecord[];
  revokedInviteIds: string[];
};

const EMPTY_STATE: PersistedMembershipState = {
  version: 1,
  memberships: [],
  revokedInviteIds: [],
};

function isRole(value: unknown): value is CollaborationRole {
  return value === "owner" || value === "editor" || value === "viewer";
}

function parseState(value: unknown): PersistedMembershipState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("membership_store_invalid");
  }
  const record = value as Record<string, unknown>;
  if (record.version !== 1 || !Array.isArray(record.memberships)
    || !Array.isArray(record.revokedInviteIds)) {
    throw new Error("membership_store_invalid");
  }
  const memberships = record.memberships.map((membership) => {
    if (typeof membership !== "object" || membership === null || Array.isArray(membership)) {
      throw new Error("membership_store_invalid");
    }
    const candidate = membership as Record<string, unknown>;
    if (typeof candidate.roomId !== "string" || typeof candidate.userId !== "string"
      || !isRole(candidate.role) || (candidate.revokedAt !== null && typeof candidate.revokedAt !== "number")
      || !Number.isSafeInteger(candidate.revision) || Number(candidate.revision) < 1) {
      throw new Error("membership_store_invalid");
    }
    return candidate as MembershipRecord;
  });
  const revokedInviteIds = record.revokedInviteIds.map((inviteId) => {
    if (typeof inviteId !== "string" || inviteId.length === 0) {
      throw new Error("membership_store_invalid");
    }
    return inviteId;
  });
  return { version: 1, memberships, revokedInviteIds };
}

export class FileMembershipDirectory implements MembershipDirectory {
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly path: string) {}

  private async readState(): Promise<PersistedMembershipState> {
    try {
      return parseState(JSON.parse(await readFile(this.path, "utf8")));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(EMPTY_STATE);
      throw error;
    }
  }

  private async writeState(state: PersistedMembershipState): Promise<void> {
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

  async getMembership(roomId: string, userId: string): Promise<MembershipRecord | null> {
    await this.queue;
    return (await this.readState()).memberships.find(
      (membership) => membership.roomId === roomId && membership.userId === userId,
    ) ?? null;
  }

  async setMembership(
    roomId: string,
    userId: string,
    role: CollaborationRole,
  ): Promise<MembershipRecord> {
    return this.mutate((state) => {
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
    });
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
    return (await this.readState()).memberships.filter((membership) => membership.roomId === roomId);
  }

  async isInviteRevoked(inviteId: string): Promise<boolean> {
    await this.queue;
    return (await this.readState()).revokedInviteIds.includes(inviteId);
  }

  async revokeInvite(inviteId: string): Promise<void> {
    await this.mutate((state) => {
      if (!state.revokedInviteIds.includes(inviteId)) state.revokedInviteIds.push(inviteId);
    });
  }

  async consumeInvite(inviteId: string): Promise<boolean> {
    return this.mutate((state) => {
      if (state.revokedInviteIds.includes(inviteId)) return false;
      state.revokedInviteIds.push(inviteId);
      return true;
    });
  }
}

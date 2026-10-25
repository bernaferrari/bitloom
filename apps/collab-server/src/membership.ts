import { randomUUID } from "node:crypto";
import {
  COLLABORATION_PROTOCOL_VERSION,
  canMutateDocument,
  type CollaborationRole,
  type CollaborationSession,
  type InviteClaims,
  type RoomMembership,
} from "@signal-foundry/collab";
import { CollaborationAuthError } from "./errors.js";
import { createSignedToken, verifyInviteToken, verifySessionCredential } from "./tokens.js";

export type MembershipRecord = RoomMembership & { revision: number };
export type InviteRecord = InviteClaims & {
  status: "active" | "revoked" | "consumed";
  /** Joins through a reusable (classroom) link. */
  uses?: number;
};
export type RoomRecord = {
  roomId: string;
  initializationId: string;
  initialized: boolean;
  /** Missing on rooms created before room expiry existed; such rooms are never expired by age alone. */
  createdAt?: number;
};
export const MAX_INVITE_TTL_MS = 24 * 60 * 60 * 1_000;
/** A classroom link admits a class, not the internet: past this many joins it stops working. */
export const MAX_LINK_INVITE_USES = 500;

const ROLE_RANK: Record<CollaborationRole, number> = { viewer: 1, editor: 2, owner: 3 };

/** Whether a stored invite still admits `claims` (same issuer, role and expiry; not revoked or used up). */
export function inviteAdmits(invite: InviteRecord | undefined, claims: InviteClaims): boolean {
  return (
    !!invite &&
    invite.status === "active" &&
    invite.roomId === claims.roomId &&
    invite.invitedByUserId === claims.invitedByUserId &&
    invite.role === claims.role &&
    invite.expiresAt === claims.expiresAt &&
    (invite.reusable === true) === (claims.reusable === true) &&
    (!invite.reusable || (invite.uses ?? 0) < MAX_LINK_INVITE_USES)
  );
}

/** Record one join: a single-use invite is spent, a link counts the join. */
export function spendInvite(invite: InviteRecord): InviteRecord {
  return invite.reusable
    ? { ...invite, uses: (invite.uses ?? 0) + 1 }
    : { ...invite, status: "consumed" };
}
export const MAX_SESSION_TTL_MS = 60 * 60 * 1_000;

function requireBoundedTtl(ttlMs: number, maximum: number): void {
  if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > maximum) {
    throw new CollaborationAuthError("credential_invalid");
  }
}

export interface MembershipDirectory {
  createRoom(
    roomId: string,
    ownerUserId: string,
    initializationId: string,
    createdAt?: number,
  ): Promise<MembershipRecord | null>;
  getRoom(roomId: string): Promise<RoomRecord | null>;
  listRooms(): Promise<RoomRecord[]>;
  /** Forget a room entirely: the room, its memberships and its invites. */
  deleteRoom(roomId: string): Promise<boolean>;
  markRoomInitialized(roomId: string, initializationId: string): Promise<boolean>;
  getMembership(roomId: string, userId: string): Promise<MembershipRecord | null>;
  setMembership(roomId: string, userId: string, role: CollaborationRole): Promise<MembershipRecord>;
  revokeMembership(roomId: string, userId: string, revokedAt: number): Promise<void>;
  listMemberships(roomId: string): Promise<MembershipRecord[]>;
  registerInvite(claims: InviteClaims): Promise<void>;
  revokeInvite(roomId: string, inviteId: string): Promise<boolean>;
  consumeInviteAndSetMembership(
    claims: InviteClaims,
    userId: string,
  ): Promise<MembershipRecord | null>;
}

export class MemoryMembershipDirectory implements MembershipDirectory {
  private readonly memberships = new Map<string, MembershipRecord>();
  private readonly invites = new Map<string, InviteRecord>();
  private readonly rooms = new Map<string, RoomRecord>();

  async createRoom(
    roomId: string,
    ownerUserId: string,
    initializationId: string,
    createdAt?: number,
  ): Promise<MembershipRecord | null> {
    if (this.rooms.has(roomId) || (await this.listMemberships(roomId)).length > 0) return null;
    this.rooms.set(roomId, {
      roomId,
      initializationId,
      initialized: false,
      ...(createdAt !== undefined ? { createdAt } : {}),
    });
    return this.setMembership(roomId, ownerUserId, "owner");
  }

  async getRoom(roomId: string): Promise<RoomRecord | null> {
    return this.rooms.get(roomId) ?? null;
  }

  async listRooms(): Promise<RoomRecord[]> {
    return [...this.rooms.values()];
  }

  async deleteRoom(roomId: string): Promise<boolean> {
    const existed = this.rooms.delete(roomId);
    for (const [key, membership] of this.memberships) {
      if (membership.roomId === roomId) this.memberships.delete(key);
    }
    for (const [inviteId, invite] of this.invites) {
      if (invite.roomId === roomId) this.invites.delete(inviteId);
    }
    return existed;
  }

  async markRoomInitialized(roomId: string, initializationId: string): Promise<boolean> {
    const room = this.rooms.get(roomId);
    if (!room || room.initializationId !== initializationId || room.initialized) return false;
    this.rooms.set(roomId, { ...room, initialized: true });
    return true;
  }

  private key(roomId: string, userId: string): string {
    return `${roomId}\0${userId}`;
  }

  async getMembership(roomId: string, userId: string): Promise<MembershipRecord | null> {
    return this.memberships.get(this.key(roomId, userId)) ?? null;
  }

  async setMembership(
    roomId: string,
    userId: string,
    role: CollaborationRole,
  ): Promise<MembershipRecord> {
    const key = this.key(roomId, userId);
    const previous = this.memberships.get(key);
    const membership: MembershipRecord = {
      roomId,
      userId,
      role,
      revokedAt: null,
      revision: (previous?.revision ?? 0) + 1,
    };
    this.memberships.set(key, membership);
    return membership;
  }

  async revokeMembership(roomId: string, userId: string, revokedAt: number): Promise<void> {
    const current = await this.getMembership(roomId, userId);
    if (!current) return;
    this.memberships.set(this.key(roomId, userId), {
      ...current,
      revokedAt,
      revision: current.revision + 1,
    });
  }

  async listMemberships(roomId: string): Promise<MembershipRecord[]> {
    return [...this.memberships.values()].filter((membership) => membership.roomId === roomId);
  }

  async registerInvite(claims: InviteClaims): Promise<void> {
    if (this.invites.has(claims.inviteId)) throw new Error("invite_id_collision");
    this.invites.set(claims.inviteId, { ...claims, status: "active" });
  }

  async revokeInvite(roomId: string, inviteId: string): Promise<boolean> {
    const invite = this.invites.get(inviteId);
    if (!invite || invite.roomId !== roomId || invite.status !== "active") return false;
    this.invites.set(inviteId, { ...invite, status: "revoked" });
    return true;
  }

  async consumeInviteAndSetMembership(
    claims: InviteClaims,
    userId: string,
  ): Promise<MembershipRecord | null> {
    const invite = this.invites.get(claims.inviteId);
    if (!invite || !inviteAdmits(invite, claims)) return null;
    const key = this.key(claims.roomId, userId);
    const previous = this.memberships.get(key);
    const membership: MembershipRecord = {
      roomId: claims.roomId,
      userId,
      role: claims.role,
      revokedAt: null,
      revision: (previous?.revision ?? 0) + 1,
    };
    this.memberships.set(key, membership);
    this.invites.set(claims.inviteId, spendInvite(invite));
    return membership;
  }
}

export class RoomAccessService {
  private readonly initializingConnections = new Map<string, string>();
  constructor(
    private readonly directory: MembershipDirectory,
    private readonly secret: string,
    private readonly now: () => number = Date.now,
  ) {}

  async createRoom(ownerUserId: string): Promise<{
    roomId: string;
    initializationId: string;
    membership: MembershipRecord;
  }> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const roomId = `room-${randomUUID()}`;
      const initializationId = randomUUID();
      const membership = await this.directory.createRoom(
        roomId,
        ownerUserId,
        initializationId,
        this.now(),
      );
      if (membership) return { roomId, initializationId, membership };
    }
    throw new Error("room_id_collision");
  }

  async claimRoomInitialization(session: CollaborationSession, socketId: string): Promise<boolean> {
    if (!session.initializationId) return false;
    const room = await this.directory.getRoom(session.roomId);
    if (!room || room.initialized || room.initializationId !== session.initializationId)
      return false;
    const current = this.initializingConnections.get(session.roomId);
    if (current && current !== socketId) return false;
    this.initializingConnections.set(session.roomId, socketId);
    return true;
  }

  async roomInitializationPending(roomId: string): Promise<boolean> {
    const room = await this.directory.getRoom(roomId);
    return room !== null && !room.initialized;
  }

  async pendingInitializationForOwner(roomId: string, userId: string): Promise<string | undefined> {
    const membership = await this.requireLiveMembership(roomId, userId);
    if (membership.role !== "owner") return undefined;
    const room = await this.directory.getRoom(roomId);
    return room && !room.initialized ? room.initializationId : undefined;
  }

  async completeRoomInitialization(session: CollaborationSession, socketId: string): Promise<void> {
    if (
      !session.initializationId ||
      !session.initializationGranted ||
      this.initializingConnections.get(session.roomId) !== socketId
    )
      return;
    await this.directory.markRoomInitialized(session.roomId, session.initializationId);
    this.initializingConnections.delete(session.roomId);
  }

  releaseInitialization(socketId: string): void {
    for (const [roomId, claimant] of this.initializingConnections) {
      if (claimant === socketId) this.initializingConnections.delete(roomId);
    }
  }

  async issueInvite(
    roomId: string,
    inviterUserId: string,
    role: Exclude<CollaborationRole, "owner">,
    ttlMs: number,
    options: { reusable?: boolean } = {},
  ): Promise<{ token: string; claims: InviteClaims }> {
    requireBoundedTtl(ttlMs, MAX_INVITE_TTL_MS);
    const inviter = await this.requireLiveMembership(roomId, inviterUserId);
    if (inviter.role !== "owner") throw new CollaborationAuthError("permission_denied");
    const issuedAt = this.now();
    const claims: InviteClaims = {
      version: COLLABORATION_PROTOCOL_VERSION,
      inviteId: randomUUID(),
      roomId,
      invitedByUserId: inviterUserId,
      role,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
      ...(options.reusable ? { reusable: true as const } : {}),
    };
    await this.directory.registerInvite(claims);
    return { token: createSignedToken(claims, this.secret), claims };
  }

  async acceptInvite(token: string, authenticatedUserId: string): Promise<MembershipRecord> {
    const claims = verifyInviteToken(token, this.secret, this.now());
    const inviter = await this.requireLiveMembership(claims.roomId, claims.invitedByUserId);
    if (inviter.role !== "owner") throw new CollaborationAuthError("permission_denied");
    // Opening a link never lowers a role: the owner (or an editor) clicking a "Can view" link keeps theirs.
    const existing = await this.directory.getMembership(claims.roomId, authenticatedUserId);
    if (existing && existing.revokedAt === null && ROLE_RANK[existing.role] >= ROLE_RANK[claims.role]) {
      return existing;
    }
    const membership = await this.directory.consumeInviteAndSetMembership(
      claims,
      authenticatedUserId,
    );
    if (!membership) throw new CollaborationAuthError("invite_revoked");
    return membership;
  }

  async issueSessionCredential(
    roomId: string,
    authenticatedUserId: string,
    ttlMs: number,
    displayName = authenticatedUserId,
    initializationId?: string,
  ): Promise<string> {
    requireBoundedTtl(ttlMs, MAX_SESSION_TTL_MS);
    await this.requireLiveMembership(roomId, authenticatedUserId);
    const issuedAt = this.now();
    return createSignedToken(
      {
        kind: "room-session",
        version: COLLABORATION_PROTOCOL_VERSION,
        credentialId: randomUUID(),
        roomId,
        userId: authenticatedUserId,
        displayName,
        issuedAt,
        expiresAt: issuedAt + ttlMs,
        ...(initializationId ? { initializationId } : {}),
      },
      this.secret,
    );
  }

  async authenticate(token: string, documentName: string): Promise<CollaborationSession> {
    const claims = verifySessionCredential(token, this.secret, this.now());
    if (claims.roomId !== documentName) throw new CollaborationAuthError("room_mismatch");
    const membership = await this.requireLiveMembership(claims.roomId, claims.userId);
    return {
      roomId: claims.roomId,
      userId: claims.userId,
      displayName: claims.displayName,
      role: membership.role,
      membershipRevision: membership.revision,
      authenticatedAt: this.now(),
      credentialExpiresAt: claims.expiresAt,
      ...(claims.initializationId ? { initializationId: claims.initializationId } : {}),
    };
  }

  async reauthorize(session: CollaborationSession): Promise<MembershipRecord> {
    if (this.now() >= session.credentialExpiresAt) {
      throw new CollaborationAuthError("credential_expired");
    }
    return this.requireLiveMembership(session.roomId, session.userId);
  }

  async canWrite(session: CollaborationSession): Promise<boolean> {
    return canMutateDocument((await this.reauthorize(session)).role);
  }

  async getMembership(roomId: string, userId: string): Promise<MembershipRecord> {
    return this.requireLiveMembership(roomId, userId);
  }

  async revokeInvite(roomId: string, actorUserId: string, inviteId: string): Promise<void> {
    const actor = await this.requireLiveMembership(roomId, actorUserId);
    if (actor.role !== "owner") throw new CollaborationAuthError("permission_denied");
    if (!(await this.directory.revokeInvite(roomId, inviteId))) {
      throw new CollaborationAuthError("permission_denied");
    }
  }

  async revokeMember(roomId: string, actorUserId: string, targetUserId: string): Promise<void> {
    const actor = await this.requireLiveMembership(roomId, actorUserId);
    if (actor.role !== "owner") throw new CollaborationAuthError("permission_denied");
    const target = await this.requireLiveMembership(roomId, targetUserId);
    if (target.role === "owner") {
      const owners = (await this.directory.listMemberships(roomId)).filter(
        (membership) => membership.role === "owner" && membership.revokedAt === null,
      );
      if (owners.length <= 1) throw new CollaborationAuthError("permission_denied");
    }
    await this.directory.revokeMembership(roomId, targetUserId, this.now());
  }

  async leaveRoom(roomId: string, userId: string): Promise<void> {
    const membership = await this.requireLiveMembership(roomId, userId);
    if (membership.role === "owner") {
      const owners = (await this.directory.listMemberships(roomId)).filter(
        (candidate) => candidate.role === "owner" && candidate.revokedAt === null,
      );
      if (owners.length <= 1) throw new CollaborationAuthError("permission_denied");
    }
    await this.directory.revokeMembership(roomId, userId, this.now());
  }

  private async requireLiveMembership(roomId: string, userId: string): Promise<MembershipRecord> {
    const membership = await this.directory.getMembership(roomId, userId);
    if (!membership) throw new CollaborationAuthError("membership_missing");
    if (membership.revokedAt !== null) throw new CollaborationAuthError("membership_revoked");
    return membership;
  }
}

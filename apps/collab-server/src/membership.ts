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
import {
  createSignedToken,
  verifyInviteToken,
  verifySessionCredential,
} from "./tokens.js";

export type MembershipRecord = RoomMembership & { revision: number };
export const MAX_INVITE_TTL_MS = 24 * 60 * 60 * 1_000;
export const MAX_SESSION_TTL_MS = 60 * 60 * 1_000;

function requireBoundedTtl(ttlMs: number, maximum: number): void {
  if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > maximum) {
    throw new CollaborationAuthError("credential_invalid");
  }
}

export interface MembershipDirectory {
  getMembership(roomId: string, userId: string): Promise<MembershipRecord | null>;
  setMembership(roomId: string, userId: string, role: CollaborationRole): Promise<MembershipRecord>;
  revokeMembership(roomId: string, userId: string, revokedAt: number): Promise<void>;
  listMemberships(roomId: string): Promise<MembershipRecord[]>;
  isInviteRevoked(inviteId: string): Promise<boolean>;
  revokeInvite(inviteId: string): Promise<void>;
  consumeInvite(inviteId: string): Promise<boolean>;
}

export class MemoryMembershipDirectory implements MembershipDirectory {
  private readonly memberships = new Map<string, MembershipRecord>();
  private readonly revokedInvites = new Set<string>();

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

  async isInviteRevoked(inviteId: string): Promise<boolean> {
    return this.revokedInvites.has(inviteId);
  }

  async revokeInvite(inviteId: string): Promise<void> {
    this.revokedInvites.add(inviteId);
  }

  async consumeInvite(inviteId: string): Promise<boolean> {
    if (this.revokedInvites.has(inviteId)) return false;
    this.revokedInvites.add(inviteId);
    return true;
  }
}

export class RoomAccessService {
  constructor(
    private readonly directory: MembershipDirectory,
    private readonly secret: string,
    private readonly now: () => number = Date.now,
  ) {}

  async issueInvite(
    roomId: string,
    inviterUserId: string,
    role: Exclude<CollaborationRole, "owner">,
    ttlMs: number,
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
    };
    return { token: createSignedToken(claims, this.secret), claims };
  }

  async acceptInvite(token: string, authenticatedUserId: string): Promise<MembershipRecord> {
    const claims = verifyInviteToken(token, this.secret, this.now());
    if (await this.directory.isInviteRevoked(claims.inviteId)) {
      throw new CollaborationAuthError("invite_revoked");
    }
    const inviter = await this.requireLiveMembership(claims.roomId, claims.invitedByUserId);
    if (inviter.role !== "owner") throw new CollaborationAuthError("permission_denied");
    if (!(await this.directory.consumeInvite(claims.inviteId))) {
      throw new CollaborationAuthError("invite_revoked");
    }
    return this.directory.setMembership(claims.roomId, authenticatedUserId, claims.role);
  }

  async issueSessionCredential(
    roomId: string,
    authenticatedUserId: string,
    ttlMs: number,
    displayName = authenticatedUserId,
  ): Promise<string> {
    requireBoundedTtl(ttlMs, MAX_SESSION_TTL_MS);
    await this.requireLiveMembership(roomId, authenticatedUserId);
    const issuedAt = this.now();
    return createSignedToken({
      kind: "room-session",
      version: COLLABORATION_PROTOCOL_VERSION,
      credentialId: randomUUID(),
      roomId,
      userId: authenticatedUserId,
      displayName,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
    }, this.secret);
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

  async revokeInvite(roomId: string, actorUserId: string, inviteId: string): Promise<void> {
    const actor = await this.requireLiveMembership(roomId, actorUserId);
    if (actor.role !== "owner") throw new CollaborationAuthError("permission_denied");
    await this.directory.revokeInvite(inviteId);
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

  private async requireLiveMembership(roomId: string, userId: string): Promise<MembershipRecord> {
    const membership = await this.directory.getMembership(roomId, userId);
    if (!membership) throw new CollaborationAuthError("membership_missing");
    if (membership.revokedAt !== null) throw new CollaborationAuthError("membership_revoked");
    return membership;
  }
}

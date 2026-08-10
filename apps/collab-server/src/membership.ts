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
export type InviteRecord = InviteClaims & { status: "active" | "revoked" | "consumed" };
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
    if (!invite || invite.status !== "active" || invite.roomId !== claims.roomId
      || invite.invitedByUserId !== claims.invitedByUserId || invite.role !== claims.role
      || invite.expiresAt !== claims.expiresAt) return null;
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
    this.invites.set(claims.inviteId, { ...invite, status: "consumed" });
    return membership;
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
    await this.directory.registerInvite(claims);
    return { token: createSignedToken(claims, this.secret), claims };
  }

  async acceptInvite(token: string, authenticatedUserId: string): Promise<MembershipRecord> {
    const claims = verifyInviteToken(token, this.secret, this.now());
    const inviter = await this.requireLiveMembership(claims.roomId, claims.invitedByUserId);
    if (inviter.role !== "owner") throw new CollaborationAuthError("permission_denied");
    const membership = await this.directory.consumeInviteAndSetMembership(claims, authenticatedUserId);
    if (!membership) throw new CollaborationAuthError("invite_revoked");
    return membership;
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

  private async requireLiveMembership(roomId: string, userId: string): Promise<MembershipRecord> {
    const membership = await this.directory.getMembership(roomId, userId);
    if (!membership) throw new CollaborationAuthError("membership_missing");
    if (membership.revokedAt !== null) throw new CollaborationAuthError("membership_revoked");
    return membership;
  }
}

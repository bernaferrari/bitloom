export const COLLABORATION_PROTOCOL_VERSION = 1 as const;

export type CollaborationRole = "owner" | "editor" | "viewer";

export type CollaborationCapability =
  "document:read" | "document:write" | "room:invite" | "room:manage";

export type RoomMembership = {
  roomId: string;
  userId: string;
  role: CollaborationRole;
  revokedAt: number | null;
};

export type InviteClaims = {
  version: typeof COLLABORATION_PROTOCOL_VERSION;
  inviteId: string;
  roomId: string;
  invitedByUserId: string;
  role: Exclude<CollaborationRole, "owner">;
  issuedAt: number;
  expiresAt: number;
  /** A classroom link: many people may join with it until it expires or is revoked. */
  reusable?: true;
};

export type CollaborationSession = {
  roomId: string;
  userId: string;
  displayName: string;
  role: CollaborationRole;
  membershipRevision: number;
  authenticatedAt: number;
  credentialExpiresAt: number;
  /** Present only on the one-time credential returned while creating a room. */
  initializationId?: string;
  /** Assigned by the server to exactly one live initializer connection. */
  initializationGranted?: boolean;
};

const CAPABILITIES: Record<CollaborationRole, readonly CollaborationCapability[]> = {
  owner: ["document:read", "document:write", "room:invite", "room:manage"],
  editor: ["document:read", "document:write"],
  viewer: ["document:read"],
};

export function capabilitiesForRole(role: CollaborationRole): readonly CollaborationCapability[] {
  return CAPABILITIES[role];
}

export function canMutateDocument(role: CollaborationRole): boolean {
  return CAPABILITIES[role].includes("document:write");
}

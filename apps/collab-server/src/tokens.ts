import { createHmac, timingSafeEqual } from "node:crypto";
import { COLLABORATION_PROTOCOL_VERSION, type InviteClaims } from "@signal-foundry/collab";
import { CollaborationAuthError } from "./errors.js";

export type SessionCredentialClaims = {
  kind: "room-session";
  version: typeof COLLABORATION_PROTOCOL_VERSION;
  credentialId: string;
  roomId: string;
  userId: string;
  displayName: string;
  issuedAt: number;
  expiresAt: number;
  initializationId?: string;
};

export type IdentityCredentialClaims = {
  kind: "identity-session";
  version: typeof COLLABORATION_PROTOCOL_VERSION;
  credentialId: string;
  userId: string;
  displayName: string;
  issuedAt: number;
  expiresAt: number;
};

type SignedClaims = InviteClaims | SessionCredentialClaims | IdentityCredentialClaims;
const MAX_CLOCK_SKEW_MS = 30_000;

const encode = (value: string) => Buffer.from(value, "utf8").toString("base64url");
const sign = (payload: string, secret: string) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 256;
}

function isTimestamp(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}

export function createSignedToken(claims: SignedClaims, secret: string): string {
  if (secret.length < 32) throw new Error("COLLAB_SECRET must contain at least 32 characters");
  const payload = encode(JSON.stringify(claims));
  return `${payload}.${sign(payload, secret)}`;
}

function decodeSignedToken(token: string, secret: string): unknown {
  if (secret.length < 32) throw new Error("COLLAB_SECRET must contain at least 32 characters");
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) throw new CollaborationAuthError("credential_invalid");
  const expected = Buffer.from(sign(payload, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    throw new CollaborationAuthError("credential_invalid");
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    throw new CollaborationAuthError("credential_invalid");
  }
}

function hasCommonClaims(value: Record<string, unknown>, now: number): boolean {
  return (
    value.version === COLLABORATION_PROTOCOL_VERSION &&
    isNonEmptyString(value.roomId) &&
    isTimestamp(value.issuedAt) &&
    isTimestamp(value.expiresAt) &&
    value.expiresAt > value.issuedAt &&
    Number(value.issuedAt) <= now + MAX_CLOCK_SKEW_MS
  );
}

export function verifySessionCredential(
  token: string,
  secret: string,
  now: number,
): SessionCredentialClaims {
  const value = decodeSignedToken(token, secret);
  if (
    !isRecord(value) ||
    !hasCommonClaims(value, now) ||
    value.kind !== "room-session" ||
    !isNonEmptyString(value.credentialId) ||
    !isNonEmptyString(value.userId) ||
    !isNonEmptyString(value.displayName) ||
    (value.initializationId !== undefined && !isNonEmptyString(value.initializationId))
  ) {
    throw new CollaborationAuthError("credential_invalid");
  }
  if (now >= Number(value.expiresAt)) throw new CollaborationAuthError("credential_expired");
  return value as SessionCredentialClaims;
}

export function verifyInviteToken(token: string, secret: string, now: number): InviteClaims {
  const value = decodeSignedToken(token, secret);
  if (
    !isRecord(value) ||
    !hasCommonClaims(value, now) ||
    !isNonEmptyString(value.inviteId) ||
    !isNonEmptyString(value.invitedByUserId) ||
    (value.role !== "editor" && value.role !== "viewer") ||
    (value.reusable !== undefined && value.reusable !== true)
  ) {
    throw new CollaborationAuthError("credential_invalid");
  }
  if (now >= Number(value.expiresAt)) throw new CollaborationAuthError("invite_expired");
  return value as InviteClaims;
}

export function verifyIdentityCredential(
  token: string,
  secret: string,
  now: number,
): IdentityCredentialClaims {
  const value = decodeSignedToken(token, secret);
  if (
    !isRecord(value) ||
    value.version !== COLLABORATION_PROTOCOL_VERSION ||
    value.kind !== "identity-session" ||
    !isNonEmptyString(value.credentialId) ||
    !isNonEmptyString(value.userId) ||
    !isNonEmptyString(value.displayName) ||
    !isTimestamp(value.issuedAt) ||
    !isTimestamp(value.expiresAt) ||
    value.expiresAt <= value.issuedAt ||
    value.issuedAt > now + MAX_CLOCK_SKEW_MS
  ) {
    throw new CollaborationAuthError("credential_invalid");
  }
  if (now >= value.expiresAt) throw new CollaborationAuthError("credential_expired");
  return value as IdentityCredentialClaims;
}

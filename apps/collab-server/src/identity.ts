import { randomUUID } from "node:crypto";
import { COLLABORATION_PROTOCOL_VERSION } from "@signal-foundry/collab";
import { CollaborationAuthError } from "./errors.js";
import { createSignedToken, verifyIdentityCredential } from "./tokens.js";

export type AuthenticatedIdentity = { userId: string; displayName: string };

export interface IdentityVerifier {
  verify(credential: string): Promise<AuthenticatedIdentity>;
}

export interface GuestIdentityIssuer {
  issueGuest(displayName: string): Promise<{ credential: string; identity: AuthenticatedIdentity; expiresAt: number }>;
}

export const MAX_IDENTITY_TTL_MS = 60 * 60 * 1_000;

export function normalizeIdentityText(value: string): string {
  const normalized = value.normalize("NFC").trim();
  if (!normalized || normalized.length > 256 || /[\u0000-\u001f\u007f-\u009f]/u.test(normalized)) {
    throw new CollaborationAuthError("credential_invalid");
  }
  return normalized;
}

export class SignedIdentityVerifier implements IdentityVerifier {
  constructor(
    private readonly secret: string,
    private readonly now: () => number = Date.now,
  ) {}

  async verify(credential: string): Promise<AuthenticatedIdentity> {
    const claims = verifyIdentityCredential(credential, this.secret, this.now());
    const userId = normalizeIdentityText(claims.userId);
    const displayName = normalizeIdentityText(claims.displayName);
    if (userId !== claims.userId || displayName !== claims.displayName) {
      throw new CollaborationAuthError("credential_invalid");
    }
    return { userId, displayName };
  }

  issue(userId: string, displayName = userId, ttlMs = 15 * 60 * 1_000): string {
    if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > MAX_IDENTITY_TTL_MS) {
      throw new CollaborationAuthError("credential_invalid");
    }
    userId = normalizeIdentityText(userId);
    displayName = normalizeIdentityText(displayName);
    const issuedAt = this.now();
    return createSignedToken({
      kind: "identity-session",
      version: COLLABORATION_PROTOCOL_VERSION,
      credentialId: randomUUID(),
      userId,
      displayName,
      issuedAt,
      expiresAt: issuedAt + ttlMs,
    }, this.secret);
  }

  async issueGuest(displayName: string): Promise<{
    credential: string;
    identity: AuthenticatedIdentity;
    expiresAt: number;
  }> {
    displayName = normalizeIdentityText(displayName);
    const userId = `guest-${randomUUID()}`;
    const ttlMs = 60 * 60 * 1_000;
    return {
      credential: this.issue(userId, displayName, ttlMs),
      identity: { userId, displayName },
      expiresAt: this.now() + ttlMs,
    };
  }
}

import { randomUUID } from "node:crypto";
import { COLLABORATION_PROTOCOL_VERSION } from "@signal-foundry/collab";
import { CollaborationAuthError } from "./errors.js";
import { createSignedToken, verifyIdentityCredential } from "./tokens.js";

export type AuthenticatedIdentity = { userId: string; displayName: string };

export interface IdentityVerifier {
  verify(credential: string): Promise<AuthenticatedIdentity>;
}

export const MAX_IDENTITY_TTL_MS = 60 * 60 * 1_000;

export class SignedIdentityVerifier implements IdentityVerifier {
  constructor(
    private readonly secret: string,
    private readonly now: () => number = Date.now,
  ) {}

  async verify(credential: string): Promise<AuthenticatedIdentity> {
    const claims = verifyIdentityCredential(credential, this.secret, this.now());
    return { userId: claims.userId, displayName: claims.displayName };
  }

  issue(userId: string, displayName = userId, ttlMs = 15 * 60 * 1_000): string {
    if (!userId || userId.length > 256 || !Number.isSafeInteger(ttlMs)
      || !displayName || displayName.length > 256 || ttlMs <= 0 || ttlMs > MAX_IDENTITY_TTL_MS) {
      throw new CollaborationAuthError("credential_invalid");
    }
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
}

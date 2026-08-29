import { createRemoteJWKSet, jwtVerify } from "jose";
import { CollaborationAuthError } from "./errors.js";
import {
  normalizeIdentityText,
  type AuthenticatedIdentity,
  type IdentityVerifier,
} from "./identity.js";

export type OidcIdentityVerifierOptions = Readonly<{
  issuer: string;
  audience: string;
  jwksUrl: string;
  clockToleranceSeconds?: number;
}>;

function validateEndpoint(value: string, field: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${field} must be an absolute URL`);
  }
  const local =
    url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "::1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error(`${field} must use https`);
  }
  return url;
}

function claimText(payload: Record<string, unknown>, ...names: string[]): string | undefined {
  for (const name of names) {
    const value = payload[name];
    if (typeof value === "string" && value.length > 0) return value;
  }
  return undefined;
}

/** OIDC JWT verifier. Room authorization still happens after identity verification. */
export class OidcIdentityVerifier implements IdentityVerifier {
  private readonly issuer: string;
  private readonly audience: string;
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>;
  private readonly clockToleranceSeconds: number;

  constructor(options: OidcIdentityVerifierOptions) {
    const issuer = validateEndpoint(options.issuer, "OIDC issuer");
    const jwksUrl = validateEndpoint(options.jwksUrl, "OIDC JWKS URL");
    if (!options.audience.trim() || options.audience.length > 256) {
      throw new Error("OIDC audience is required and bounded");
    }
    const clockToleranceSeconds = options.clockToleranceSeconds ?? 30;
    if (
      !Number.isSafeInteger(clockToleranceSeconds) ||
      clockToleranceSeconds < 0 ||
      clockToleranceSeconds > 120
    ) {
      throw new Error("OIDC clock tolerance is out of bounds");
    }
    this.issuer = issuer.toString().replace(/\/$/, "");
    this.audience = options.audience.trim();
    this.jwks = createRemoteJWKSet(jwksUrl);
    this.clockToleranceSeconds = clockToleranceSeconds;
  }

  async verify(credential: string): Promise<AuthenticatedIdentity> {
    if (typeof credential !== "string" || credential.length < 32 || credential.length > 16 * 1024) {
      throw new CollaborationAuthError("credential_invalid");
    }
    try {
      const { payload } = await jwtVerify(credential, this.jwks, {
        issuer: this.issuer,
        audience: this.audience,
        clockTolerance: this.clockToleranceSeconds,
        algorithms: ["RS256", "ES256", "EdDSA"],
      });
      const claims = payload as Record<string, unknown>;
      const rawUserId = claimText(claims, "sub");
      if (!rawUserId) throw new CollaborationAuthError("credential_invalid");
      const rawDisplayName =
        claimText(claims, "name", "preferred_username", "email", "sub") ?? rawUserId;
      const userId = normalizeIdentityText(rawUserId);
      const displayName = normalizeIdentityText(rawDisplayName);
      return { userId, displayName };
    } catch (error) {
      if (error instanceof CollaborationAuthError) throw error;
      throw new CollaborationAuthError("credential_invalid");
    }
  }
}

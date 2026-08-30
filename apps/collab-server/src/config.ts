import { resolve } from "node:path";

export type CollaborationAuthMode = "noop" | "oidc";

export type CollaborationServerEnvironment = {
  port: number;
  secret: string;
  identitySecret: string;
  dataDirectory: string;
  allowedOrigins: string[];
  allowGuestIdentity: boolean;
  authMode: CollaborationAuthMode;
  bootstrapRoomId: string | null;
  bootstrapOwnerUserId: string | null;
  redisUrl: string | null;
  trustProxy?: boolean;
  oidcIssuer: string | null;
  oidcAudience: string | null;
  oidcJwksUrl: string | null;
};

export function readServerEnvironment(
  environment: NodeJS.ProcessEnv = process.env,
): CollaborationServerEnvironment {
  const secret = environment.COLLAB_SECRET ?? "";
  if (secret.length < 32) throw new Error("COLLAB_SECRET must contain at least 32 characters");
  const identitySecret = environment.COLLAB_IDENTITY_SECRET ?? "";
  if (identitySecret.length < 32) {
    throw new Error("COLLAB_IDENTITY_SECRET must contain at least 32 characters");
  }
  if (identitySecret === secret) throw new Error("identity and room secrets must be distinct");
  const port = Number(environment.COLLAB_PORT ?? 1234);
  if (!Number.isSafeInteger(port) || port < 0 || port > 65_535) {
    throw new Error("COLLAB_PORT must be an integer between 0 and 65535");
  }
  const bootstrapRoomId = environment.COLLAB_BOOTSTRAP_ROOM_ID?.trim() || null;
  const bootstrapOwnerUserId = environment.COLLAB_BOOTSTRAP_OWNER_USER_ID?.trim() || null;
  if ((bootstrapRoomId === null) !== (bootstrapOwnerUserId === null)) {
    throw new Error("bootstrap room and owner must be configured together");
  }
  const oidcIssuer = environment.COLLAB_OIDC_ISSUER?.trim() || null;
  const oidcAudience = environment.COLLAB_OIDC_AUDIENCE?.trim() || null;
  const oidcJwksUrl = environment.COLLAB_OIDC_JWKS_URL?.trim() || null;
  if (
    [oidcIssuer, oidcAudience, oidcJwksUrl].some((value) => value !== null) &&
    [oidcIssuer, oidcAudience, oidcJwksUrl].some((value) => value === null)
  ) {
    throw new Error("OIDC issuer, audience, and JWKS URL must be configured together");
  }
  const authMode = environment.COLLAB_AUTH_MODE?.trim() || "noop";
  if (authMode !== "noop" && authMode !== "oidc") {
    throw new Error('COLLAB_AUTH_MODE must be "noop" or "oidc"');
  }
  if (authMode === "oidc" && oidcIssuer === null) {
    throw new Error("OIDC auth mode requires issuer, audience, and JWKS URL");
  }
  if (oidcIssuer !== null && environment.COLLAB_ALLOW_GUEST_IDENTITY === "true") {
    throw new Error("guest identity and OIDC cannot be enabled together");
  }
  return {
    port,
    secret,
    identitySecret,
    dataDirectory: resolve(environment.COLLAB_DATA_DIR ?? ".collab-data"),
    allowedOrigins: (environment.COLLAB_ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    allowGuestIdentity: environment.COLLAB_ALLOW_GUEST_IDENTITY === "true",
    authMode,
    bootstrapRoomId,
    bootstrapOwnerUserId,
    redisUrl: environment.COLLAB_REDIS_URL?.trim() || null,
    // Forwarded client addresses are accepted only with an explicit opt-in.
    trustProxy: environment.COLLAB_TRUST_PROXY === "true",
    oidcIssuer,
    oidcAudience,
    oidcJwksUrl,
  };
}

import { resolve } from "node:path";

export type CollaborationServerEnvironment = {
  port: number;
  secret: string;
  identitySecret: string;
  dataDirectory: string;
  allowedOrigins: string[];
  allowGuestIdentity: boolean;
  bootstrapRoomId: string | null;
  bootstrapOwnerUserId: string | null;
  redisUrl: string | null;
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
    bootstrapRoomId,
    bootstrapOwnerUserId,
    redisUrl: environment.COLLAB_REDIS_URL?.trim() || null,
  };
}

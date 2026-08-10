import { resolve } from "node:path";

export type CollaborationServerEnvironment = {
  port: number;
  secret: string;
  dataDirectory: string;
  bootstrapRoomId: string | null;
  bootstrapOwnerUserId: string | null;
};

export function readServerEnvironment(
  environment: NodeJS.ProcessEnv = process.env,
): CollaborationServerEnvironment {
  const secret = environment.COLLAB_SECRET ?? "";
  if (secret.length < 32) throw new Error("COLLAB_SECRET must contain at least 32 characters");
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
    dataDirectory: resolve(environment.COLLAB_DATA_DIR ?? ".collab-data"),
    bootstrapRoomId,
    bootstrapOwnerUserId,
  };
}

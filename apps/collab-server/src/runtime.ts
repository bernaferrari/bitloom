import { join } from "node:path";
import { FileDocumentStore } from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { RoomAccessService } from "./membership.js";
import { createCollaborationServer } from "./server.js";
import type { CollaborationServerEnvironment } from "./config.js";
import { createControlPlaneHandler } from "./controlPlane.js";
import { SignedIdentityVerifier } from "./identity.js";
import { DurableGuestIdentityIssuer, FileGuestRefreshStore } from "./guestIdentity.js";
import { RedisCollaborationUpdateBus } from "./updateBus.js";

export type ServerRuntimeOptions = { now?: () => number; sessionTtlMs?: number };

export async function createServerRuntime(
  config: CollaborationServerEnvironment,
  options: ServerRuntimeOptions = {},
) {
  const memberships = new FileMembershipDirectory(join(config.dataDirectory, "memberships.json"));
  if (config.bootstrapRoomId && config.bootstrapOwnerUserId
    && !(await memberships.getMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId))) {
    await memberships.setMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId, "owner");
  }
  const access = new RoomAccessService(memberships, config.secret, options.now);
  const identities = new SignedIdentityVerifier(config.identitySecret, options.now);
  const guestIdentities = config.allowGuestIdentity
    ? new DurableGuestIdentityIssuer(
      identities,
      new FileGuestRefreshStore(join(config.dataDirectory, "guest-identities.json")),
      options.now,
    )
    : undefined;
  const updateBus = config.redisUrl
    ? await RedisCollaborationUpdateBus.connect({ url: config.redisUrl })
    : undefined;
  const server = createCollaborationServer({
    access,
    documents: new FileDocumentStore(join(config.dataDirectory, "documents")),
    port: config.port,
    controlPlane: createControlPlaneHandler({
      access,
      identities,
      ...(guestIdentities ? { guestIdentities } : {}),
      allowedOrigins: config.allowedOrigins,
      ...(options.sessionTtlMs ? { sessionTtlMs: options.sessionTtlMs } : {}),
    }),
    ...(updateBus ? { updateBus } : {}),
  });
  return { server, memberships, access, identities };
}

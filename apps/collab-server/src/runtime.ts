import { join } from "node:path";
import { FileDocumentStore } from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { RoomAccessService } from "./membership.js";
import { createCollaborationServer } from "./server.js";
import type { CollaborationServerEnvironment } from "./config.js";
import { createControlPlaneHandler } from "./controlPlane.js";
import { SignedIdentityVerifier } from "./identity.js";

export async function createServerRuntime(config: CollaborationServerEnvironment) {
  const memberships = new FileMembershipDirectory(join(config.dataDirectory, "memberships.json"));
  if (config.bootstrapRoomId && config.bootstrapOwnerUserId
    && !(await memberships.getMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId))) {
    await memberships.setMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId, "owner");
  }
  const access = new RoomAccessService(memberships, config.secret);
  const identities = new SignedIdentityVerifier(config.identitySecret);
  const server = createCollaborationServer({
    access,
    documents: new FileDocumentStore(join(config.dataDirectory, "documents")),
    port: config.port,
    controlPlane: createControlPlaneHandler({
      access,
      identities,
      allowedOrigins: config.allowedOrigins,
    }),
  });
  return { server, memberships, access, identities };
}

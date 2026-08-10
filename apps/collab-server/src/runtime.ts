import { join } from "node:path";
import { FileDocumentStore } from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { RoomAccessService } from "./membership.js";
import { createCollaborationServer } from "./server.js";
import type { CollaborationServerEnvironment } from "./config.js";

export async function createServerRuntime(config: CollaborationServerEnvironment) {
  const memberships = new FileMembershipDirectory(join(config.dataDirectory, "memberships.json"));
  if (config.bootstrapRoomId && config.bootstrapOwnerUserId
    && !(await memberships.getMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId))) {
    await memberships.setMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId, "owner");
  }
  const access = new RoomAccessService(memberships, config.secret);
  const server = createCollaborationServer({
    access,
    documents: new FileDocumentStore(join(config.dataDirectory, "documents")),
    port: config.port,
  });
  return { server, memberships, access };
}

import { join } from "node:path";
import { FileDocumentStore, RedisDocumentStore, type DurableDocumentStore } from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { RoomAccessService, type MembershipDirectory } from "./membership.js";
import { createCollaborationServer } from "./server.js";
import type { CollaborationServerEnvironment } from "./config.js";
import { createControlPlaneHandler } from "./controlPlane.js";
import { SignedIdentityVerifier } from "./identity.js";
import { DurableGuestIdentityIssuer, FileGuestRefreshStore } from "./guestIdentity.js";
import { RedisCollaborationUpdateBus } from "./updateBus.js";
import { RedisMembershipDirectory } from "./redisMembership.js";
import { OidcIdentityVerifier } from "./oidc.js";
import type { IdentityVerifier } from "./identity.js";

export type ServerRuntimeOptions = { now?: () => number; sessionTtlMs?: number };

export async function createServerRuntime(
  config: CollaborationServerEnvironment,
  options: ServerRuntimeOptions = {},
) {
  const memberships: MembershipDirectory = config.redisUrl
    ? await RedisMembershipDirectory.connect({ url: config.redisUrl })
    : new FileMembershipDirectory(join(config.dataDirectory, "memberships.json"));
  const documents: DurableDocumentStore = config.redisUrl
    ? await RedisDocumentStore.connect({ url: config.redisUrl })
    : new FileDocumentStore(join(config.dataDirectory, "documents"));
  if (config.bootstrapRoomId && config.bootstrapOwnerUserId
    && !(await memberships.getMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId))) {
    await memberships.setMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId, "owner");
  }
  const access = new RoomAccessService(memberships, config.secret, options.now);
  const signedIdentities = new SignedIdentityVerifier(config.identitySecret, options.now);
  const identities: IdentityVerifier = config.oidcIssuer && config.oidcAudience && config.oidcJwksUrl
    ? new OidcIdentityVerifier({
      issuer: config.oidcIssuer,
      audience: config.oidcAudience,
      jwksUrl: config.oidcJwksUrl,
    })
    : signedIdentities;
  const guestIdentities = config.allowGuestIdentity
    ? new DurableGuestIdentityIssuer(
      signedIdentities,
      new FileGuestRefreshStore(join(config.dataDirectory, "guest-identities.json")),
      options.now,
    )
    : undefined;
  const updateBus = config.redisUrl
    ? await RedisCollaborationUpdateBus.connect({ url: config.redisUrl })
    : undefined;
  let ready = true;
  const server = createCollaborationServer({
    access,
    documents,
    port: config.port,
    controlPlane: createControlPlaneHandler({
      access,
      identities,
      ...(guestIdentities ? { guestIdentities } : {}),
      allowedOrigins: config.allowedOrigins,
      readiness: () => ({
        ready,
        storage: config.redisUrl ? "redis" : "file",
        oidc: !!config.oidcIssuer,
      }),
      ...(options.sessionTtlMs ? { sessionTtlMs: options.sessionTtlMs } : {}),
    }),
    ...(updateBus ? { updateBus } : {}),
  });
  const destroy = server.destroy.bind(server);
  server.destroy = async () => {
    ready = false;
    await destroy();
    await Promise.all([
      (memberships as { close?: () => Promise<void> }).close?.(),
      (documents as { close?: () => Promise<void> }).close?.(),
    ]);
  };
  return { server, memberships, documents, access, identities, signedIdentities };
}

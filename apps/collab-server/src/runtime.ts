import { join } from "node:path";
import type { CollaborationServerEnvironment } from "./config.js";
import {
  FileDocumentStore,
  RedisDocumentStore,
  type DurableDocumentStore,
} from "./documentStore.js";
import { FileMembershipDirectory } from "./fileMembership.js";
import { RoomAccessService, type MembershipDirectory } from "./membership.js";
import { createCollaborationServer } from "./server.js";
import {
  createRateLimitMiddleware,
  parseRateLimitPerSecond,
  SlidingWindowRateLimiter,
} from "./rateLimit.js";
import { createControlPlaneHandler } from "./controlPlane.js";
import { SignedIdentityVerifier } from "./identity.js";
import {
  DurableGuestIdentityIssuer,
  FileGuestRefreshStore,
  RedisGuestRefreshStore,
  type GuestRefreshStore,
} from "./guestIdentity.js";
import { RedisCollaborationUpdateBus } from "./updateBus.js";
import { RedisMembershipDirectory } from "./redisMembership.js";
import { OidcIdentityVerifier } from "./oidc.js";
import type { IdentityVerifier } from "./identity.js";
import { RedisHealth, observeRedisMethods, type RedisHealthEvent } from "./redisHealth.js";

export type ServerRuntimeOptions = {
  now?: () => number;
  sessionTtlMs?: number;
  rateLimitPerSecond?: number;
  onRedisEvent?: (event: RedisHealthEvent) => void;
};

export async function createServerRuntime(
  config: CollaborationServerEnvironment,
  options: ServerRuntimeOptions = {},
) {
  const redisHealth = new RedisHealth(Boolean(config.redisUrl), options.onRedisEvent);
  const rawMemberships: MembershipDirectory = config.redisUrl
    ? await RedisMembershipDirectory.connect({
        url: config.redisUrl,
        onError: (error) => redisHealth.recordFailure(error, "memberships.client"),
      })
    : new FileMembershipDirectory(join(config.dataDirectory, "memberships.json"));
  const memberships: MembershipDirectory = config.redisUrl
    ? observeRedisMethods(rawMemberships, redisHealth, "memberships")
    : rawMemberships;
  const rawDocuments: DurableDocumentStore = config.redisUrl
    ? await RedisDocumentStore.connect({
        url: config.redisUrl,
        onError: (error) => redisHealth.recordFailure(error, "documents.client"),
      })
    : new FileDocumentStore(join(config.dataDirectory, "documents"));
  const documents: DurableDocumentStore = config.redisUrl
    ? observeRedisMethods(rawDocuments, redisHealth, "documents")
    : rawDocuments;
  if (
    config.bootstrapRoomId &&
    config.bootstrapOwnerUserId &&
    !(await memberships.getMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId))
  ) {
    await memberships.setMembership(config.bootstrapRoomId, config.bootstrapOwnerUserId, "owner");
  }
  const access = new RoomAccessService(memberships, config.secret, options.now);
  const signedIdentities = new SignedIdentityVerifier(config.identitySecret, options.now);
  const identities: IdentityVerifier =
    config.authMode === "oidc" && config.oidcIssuer && config.oidcAudience && config.oidcJwksUrl
      ? new OidcIdentityVerifier({
          issuer: config.oidcIssuer,
          audience: config.oidcAudience,
          jwksUrl: config.oidcJwksUrl,
        })
      : signedIdentities;
  const rawGuestStore: (GuestRefreshStore & { close?: () => Promise<void> }) | undefined =
    config.allowGuestIdentity
      ? config.redisUrl
        ? await RedisGuestRefreshStore.connect({
            url: config.redisUrl,
            onError: (error) => redisHealth.recordFailure(error, "guest.client"),
          })
        : new FileGuestRefreshStore(join(config.dataDirectory, "guest-identities.json"))
      : undefined;
  const guestStore =
    rawGuestStore && config.redisUrl
      ? observeRedisMethods(rawGuestStore, redisHealth, "guest")
      : rawGuestStore;
  const guestIdentities = guestStore
    ? new DurableGuestIdentityIssuer(signedIdentities, guestStore, options.now)
    : undefined;
  const updateBus = config.redisUrl
    ? await RedisCollaborationUpdateBus.connect({
        url: config.redisUrl,
        onError: (error, operation) => redisHealth.recordFailure(error, `updateBus.${operation}`),
      })
    : undefined;
  let ready = true;
  const server = createCollaborationServer({
    access,
    documents,
    port: config.port,
    controlPlane: createRateLimitMiddleware(
      createControlPlaneHandler({
        access,
        identities,
        ...(guestIdentities ? { guestIdentities } : {}),
        allowedOrigins: config.allowedOrigins,
        readiness: () => ({
          ready: ready && redisHealth.snapshot().ready,
          storage: config.redisUrl ? "redis" : "file",
          oidc: config.authMode === "oidc",
          authMode: config.authMode,
          redis: redisHealth.snapshot(),
        }),
        verifiedPrincipalLimiter: new SlidingWindowRateLimiter(
          options.rateLimitPerSecond ??
            parseRateLimitPerSecond(process.env.COLLAB_RATE_LIMIT_PER_SECOND),
          1_000,
          options.now,
        ),
        trustProxy: config.trustProxy ?? false,
        ...(options.sessionTtlMs ? { sessionTtlMs: options.sessionTtlMs } : {}),
      }),
      new SlidingWindowRateLimiter(
        options.rateLimitPerSecond ??
          parseRateLimitPerSecond(process.env.COLLAB_RATE_LIMIT_PER_SECOND),
        1_000,
        options.now,
      ),
      { trustProxy: config.trustProxy ?? false },
    ),
    ...(updateBus ? { updateBus } : {}),
  });
  const destroy = server.destroy.bind(server);
  server.destroy = async () => {
    ready = false;
    await destroy();
    await Promise.all([
      (memberships as { close?: () => Promise<void> }).close?.(),
      (documents as { close?: () => Promise<void> }).close?.(),
      guestStore?.close?.(),
    ]);
  };
  return {
    server,
    memberships,
    documents,
    access,
    identities,
    signedIdentities,
    redisHealth,
  };
}

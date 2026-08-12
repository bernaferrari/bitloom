# Collaboration Deployment Profiles

This document is the operational boundary for the collaboration server. It
prevents the Redis update bus from being mistaken for a complete horizontal
deployment.

## Local and single-node mode

The default runtime uses the atomic mode-0600 file stores under
`COLLAB_DATA_DIR`:

- `memberships.json` contains live membership revisions, room initialization
  reservations, and invite state.
- `documents/` contains hashed Yjs checkpoints.
- `guest-identities.json` contains only hashed rotating recovery credentials.

This profile is appropriate for local development, a self-hosted single
process, and an offline desktop-adjacent deployment. Do not mount the same file
directory read/write into multiple server processes.

## Shared multi-instance mode

Set `COLLAB_REDIS_URL` explicitly. The runtime then uses:

- Redis optimistic transactions for the complete validated membership V3 record;
- Redis WATCH/MULTI checkpoint writes that merge Yjs state before committing;
- Redis WATCH/MULTI guest-recovery rotation and revocation records;
- Redis room channels carrying true Yjs updates, tagged with the publishing
  instance ID so a process never replays its own update.

Every instance must use the same Redis namespace, `COLLAB_SECRET`, and
`COLLAB_IDENTITY_SECRET`. Redis must be private to the deployment, encrypted in
transit where the network is not trusted, access-controlled, monitored, and
backed up according to the retention policy of the host application. Set a
bounded Redis client timeout and restart the process on unrecoverable connection
failure; a Redis outage must fail closed rather than silently reverting to file
storage.

The WebSocket layer may be load-balanced without sticky sessions because room
updates are propagated through Redis. Awareness is intentionally ephemeral and
must not be used as durable state. Rolling deploys must keep the same Redis
namespace and protocol version until all old clients have drained.

### Probes and rollout contract

`GET /healthz` is an unauthenticated liveness probe and returns `200` with
`Cache-Control: no-store` while the process is serving requests. `GET /readyz`
is an unauthenticated readiness probe; it returns `503` once shutdown begins and
includes the selected storage profile and whether OIDC verification is enabled.
Neither endpoint grants room access or accepts mutation requests. A load
balancer should remove an instance on `/readyz` failure, allow existing sockets
to drain, then terminate it. Deployments must verify both probes after every
configuration change and before advertising a new instance.

## Required production identity boundary

Guest identity is disabled unless `COLLAB_ALLOW_GUEST_IDENTITY=true` and an
origin is allowlisted. For production OIDC, set all three variables together:
`COLLAB_OIDC_ISSUER`, `COLLAB_OIDC_AUDIENCE`, and
`COLLAB_OIDC_JWKS_URL`. Issuer and JWKS endpoints must use HTTPS (localhost is
allowed for development), and guest bootstrap is deliberately incompatible
with OIDC mode. The server must never accept a user ID from a request body, and
room authorization remains live on every inbound mutation even when the
identity provider is external.

## Backups, restore, and deletion

Back up the Redis membership, guest-recovery, and all document keys together
with the deployment's encryption and key-rotation metadata. A restore drill
must verify:

1. membership revisions and consumed/revoked invites are restored atomically;
2. a Yjs document opens with the same topology and revision;
3. a revoked user cannot reconnect using a pre-restore credential;
4. guest recovery records can be forgotten without leaving reusable hashes;
5. guest recovery uses the same Redis namespace in every instance (it must not
   silently fall back to a local file store).

Document keys are content-addressed by SHA-256 of the room ID and are never
derived from unsanitized Redis key text. Deletion must remove membership,
document, guest recovery, and audit records according to the host retention
policy.

## Current release evidence

The repository includes a two-server Hocuspocus integration test using an
in-memory update bus and an optional Redis integration test enabled by
`COLLAB_REDIS_TEST_URL`; CI runs the latter with a Redis service. CI also runs
`pnpm collab:backup:drill`, which reopens file stores, checks topology and
membership recovery, and proves revoked guest credentials cannot rotate. The
remaining operational work is host-specific: OIDC wiring, encrypted Redis
provisioning, production backup/restore execution, and load/rolling-deploy
evidence must be completed by the deployment owner before claiming a production
SLO.

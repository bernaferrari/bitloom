# Collaboration server ops runbook

Status: procedures defined and referenced to repository commands only. No
production deployment has been operated with this runbook yet, and no audit,
drill execution, or SLO beyond what CI runs is claimed here. Host-specific
evidence must be recorded by the deployment owner.

Scope: `apps/collab-server` (`@signal-foundry/collab-server`). The operational
boundary contract lives in `docs/architecture/COLLABORATION_DEPLOYMENT.md`;
this runbook is the step-by-step companion for deploy, OIDC setup, backup
drills, monitoring, and incidents.

## Deployment checklist

Run top to bottom before advertising an instance to a load balancer.

1. Secrets: generate two distinct values of at least 32 characters for
   `COLLAB_SECRET` (room/session credentials) and `COLLAB_IDENTITY_SECRET`
   (signed identity credentials). The server refuses to start if either is
   short or if both are equal. Store them in the host secret manager, not in
   the repo or images.
2. Storage profile:
   - Single instance: leave `COLLAB_REDIS_URL` unset; the server uses atomic
     mode-0600 file stores under `COLLAB_DATA_DIR` (default `.collab-data`).
     Never mount the same data directory read/write into two processes.
   - Multiple instances: set `COLLAB_REDIS_URL` to a private Redis. Every
     instance must share the same Redis namespace and both secrets.
3. Network: set `COLLAB_PORT` and `COLLAB_ALLOWED_ORIGINS` (comma-separated
   exact origins; the control plane rejects requests carrying any other
   `Origin`).
4. Identity mode: pick `COLLAB_AUTH_MODE` (`noop` or `oidc`; default `noop`).
   Follow "OIDC setup" below for `oidc`. If guest bootstrap is required
   (`COLLAB_ALLOW_GUEST_IDENTITY=true`), OIDC variables must not be set — the
   combination is rejected at startup by design.
5. Optional bootstrap room: `COLLAB_BOOTSTRAP_ROOM_ID` and
   `COLLAB_BOOTSTRAP_OWNER_USER_ID` must be set together or not at all.
6. Start the process and confirm both startup log lines on stdout:
   - `Signal Foundry collaboration server listening on <url>`
   - `collaboration auth mode: <noop|oidc>` — this line is the authoritative
     record of which identity verifier is active; reconcile it against the
     intended mode before proceeding.
7. Verify probes (see "Monitoring hooks"): `GET /healthz` returns 200 with
   `Cache-Control: no-store`; `GET /readyz` returns 200 and its JSON reports
   the intended `storage` (`file` or `redis`), `oidc` boolean, and `authMode`.
8. Attach to the load balancer only after both probes pass. On rollout,
   remove an instance on `/readyz` failure, let sockets drain, then terminate.

## OIDC setup

The OIDC mode verifies inbound identity credentials as JWTs and keeps room
authorization local; it does not delegate authorization to the provider.

1. At the identity provider, register the collaboration server as a resource
   with an audience value (bounded to 256 characters) and note the issuer and
   JWKS endpoints. Issuer and JWKS URLs must be absolute HTTPS URLs (HTTP is
   accepted only for localhost/127.0.0.1/::1 during development). Tokens must
   be signed with RS256, ES256, or EdDSA and carry a `sub` claim; display name
   falls back through `name`, `preferred_username`, `email`, then `sub`.
2. Set all three variables together:
   `COLLAB_OIDC_ISSUER`, `COLLAB_OIDC_AUDIENCE`, `COLLAB_OIDC_JWKS_URL`.
   Partial configuration is rejected at startup ("must be configured
   together").
3. Set `COLLAB_AUTH_MODE=oidc`. Omitting the mode while setting the trio
   leaves the server on the signed (`noop`) verifier — the auth-mode startup
   log line and the `/readyz` `authMode` field exist to catch exactly this
   drift.
4. Ensure `COLLAB_ALLOW_GUEST_IDENTITY` is not `true`; guest bootstrap and
   OIDC are mutually exclusive and rejected together at startup.
5. Restart and verify: `/readyz` reports `oidc: true` and `authMode: "oidc"`,
   and a signed (non-OIDC) identity credential is rejected with a generic 401
   on `/v1/` endpoints.
6. Rollback to `noop` is a mode change plus restart: set `COLLAB_AUTH_MODE=
   noop` (or unset it) and restart. This is an operator decision to accept
   signed-identity credentials issued under `COLLAB_IDENTITY_SECRET`, not a
   silent fallback; announce it to users of the affected origin.

## Backup and restore drill

Continuous evidence: CI runs `pnpm collab:backup:drill` on every push
(`verification` job, step "collaboration file backup and restore drill"). The
command executes `apps/collab-server/src/backupDrill.ts`, which:

1. creates a room, invite, accepted membership, a Yjs document checkpoint, and
   a guest recovery record in the file stores (`memberships.json`,
   `documents/`, `guest-identities.json`);
2. reopens all three stores as a new process would and proves the document
   restores with the same topology, the membership restores with the same
   role, and a revoked guest recovery credential cannot rotate;
3. prints a `collaboration-backup-drill-v1` JSON verdict with
   `status: "pass"` on success and a non-zero exit on failure.

Host drill procedure (run on a schedule the deployment owner defines, and
after any storage migration):

1. Snapshot the deployment's real backups (the `COLLAB_DATA_DIR` tree in file
   mode, or the Redis membership, guest-recovery, and document keys together
   with key-rotation metadata in Redis mode) into an isolated environment.
2. Restore them into a fresh server instance with the same secrets and
   `COLLAB_REDIS_URL` namespace (file mode) or restored keys (Redis mode).
3. Start the instance and confirm the startup log lines and both probes; open
   a restored document and confirm topology, revision, and membership roles.
4. Confirm a revoked member's pre-restore credential is refused (generic 401)
   and that guest recovery records can still be forgotten.
5. Record the run (date, backup id, verdict) in the host's evidence store.
   Until a host records such a run, no production restore claim may cite this
   file.

Known limitation: `backupDrill.ts` exercises the file stores only. Redis-mode
restore verification is host-specific tooling on top of the checks in
`COLLABORATION_DEPLOYMENT.md` ("Backups, restore, and deletion").

## Monitoring hooks

- `GET /healthz` — unauthenticated liveness. 200 with `Cache-Control:
  no-store` while the process serves requests; 405 for non-GET/HEAD.
- `GET /readyz` — unauthenticated readiness. 200 while ready, 503 once
  shutdown begins. Payload (both probes):

  ```json
  {
    "status": "ok",
    "service": "signal-foundry-collaboration",
    "ready": true,
    "storage": "file",
    "oidc": false,
    "authMode": "noop"
  }
  ```

- Neither probe grants room access or accepts mutations; scrape freely.
- Recommended alerts: `/readyz` non-200 on any instance; probe `authMode` or
  `storage` differing from the intended deployment configuration (mode drift);
  repeated 401 spikes on `/v1/` endpoints after an identity-provider change
  (key rotation or issuer change).
- Startup failures are loud by design: invalid secret lengths, equal secrets,
  a partial OIDC trio, `oidc` mode without the trio, guest+OIDC combined, or
  an unknown `COLLAB_AUTH_MODE` each crash the process with a named error.
  Alert on restart loops with these messages.

## Incident steps

1. Identify the blast radius first: one instance or all? Check `/readyz` per
   instance; a storage outage affects all, an auth outage affects all
   identity verification, a single-instance hang usually does not.
2. Identity verification outage (OIDC provider unreachable or rotating keys):
   verification fails closed with generic 401s — room data is untouched.
   Options: wait out provider recovery (JWKS is fetched per verification), or
   decide on an explicit rollback to `COLLAB_AUTH_MODE=noop` per the OIDC
   setup section. Do not weaken `COLLAB_ALLOWED_ORIGINS` or secret lengths as
   a workaround.
3. Storage outage (Redis unreachable in shared mode): the server fails closed
   rather than reverting to file storage. Remove instances from the load
   balancer on `/readyz` failure, let sockets drain, restart the process once
   Redis is healthy; do not remount the same data directory or namespace into
   a second live process.
4. Suspected data corruption or bad deletion: stop writes by failing the load
   balancer to a holding page, snapshot current state before touching it,
   then follow the host drill procedure above to restore. Deletion must remove
   membership, document, guest recovery, and audit records together per the
   host retention policy.
5. Capture evidence for the postmortem: startup log lines (including auth
   mode), probe payloads before/after, backup ids involved, timeline of
   restarts. File host-specific findings in the deployment owner's evidence
   store; do not retroactively mark this runbook as audited.

# Collaboration server local ops

Local drill entry points for `@signal-foundry/collab-server`. The real
deployment procedures (secrets, OIDC, probes, incidents) live in
`docs/release-evidence/collab-ops-runbook.md`; this file only covers the
redis-backed multi-instance drill you can run on a laptop.

## Redis-backed multi-instance drill (one command)

Prerequisite: a Docker engine (Compose v2). The app containers copy the
workspace out of the read-only repo mount and install dependencies
container-side, so host `node_modules` are never reused or mutated. First run
takes a few minutes (workspace copy + dependency install).

```bash
docker compose -f apps/collab-server/ops/docker-compose.yml up -d --wait
```

`--wait` blocks until Redis answers `PING` and both instances pass `/readyz`.
Then verify both instances report Redis storage and share one namespace:

```bash
curl -fsS http://127.0.0.1:18741/readyz   # expect "storage":"redis"
curl -fsS http://127.0.0.1:18742/readyz   # expect "storage":"redis", same secrets/namespace
```

Teardown (drops the ephemeral Redis data; keeps the pnpm-store volume for fast
re-runs — add `-v` to drop that too):

```bash
docker compose -f apps/collab-server/ops/docker-compose.yml down
```

Layout: `ops/docker-compose.yml` — `redis` + `collab-a` (127.0.0.1:18741) +
`collab-b` (127.0.0.1:18742), drill-only secrets bound to loopback.

## What this drill does and does not prove

- Does: multi-instance startup against shared Redis (`COLLAB_REDIS_URL`),
  readiness probes reporting `storage: "redis"`, same-namespace operation.
- Does not: restore real backups, exercise OIDC, or substitute for the host
  drill protocol in the runbook ("Backup and restore drill"). Production
  secrets must come from the host secret manager — the compose values are
  fixed drill strings and must never reach a real deployment.

## File-store backup drill (CI evidence)

```bash
pnpm collab:backup:drill                      # JSON verdict on stdout
pnpm collab:backup:drill -- --out <path.json> # + archived artifact file
```

Record host runs with
`docs/release-evidence/backup-drill-evidence.template.md`.

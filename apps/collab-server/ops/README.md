# Collab ops drill sequences

Ordered commands for the local `@signal-foundry/collab-server` evidence
drills. Rationale and limits: `../ops.md`. Production protocol (secrets,
OIDC, host restore drill): `docs/release-evidence/collab-ops-runbook.md`.
All commands run from the repo root.

## 1. File-store backup drill

Proves the file-store round-trip (membership, document checkpoint, guest
revocation/rotation) and emits a machine-readable verdict:

```bash
pnpm collab:backup:drill                      # verdict JSON on stdout
pnpm collab:backup:drill -- --out <path.json> # also writes the verdict to <path.json> for CI archiving
```

Expect `"status": "pass"`. With `--out`, the artifact path is logged on
stdout after the verdict. Record the run with
`docs/release-evidence/backup-drill-evidence.template.md` and archive the
`--out` artifact next to it.

## 2. Redis-backed multi-instance drill

Proves two server instances share one Redis-backed namespace on a laptop
(first run copies the workspace and installs dependencies container-side;
allow a few minutes):

```bash
# Start Redis + two collab-server instances; --wait blocks until all healthy
docker compose -f apps/collab-server/ops/docker-compose.yml up -d --wait

# Both instances must report Redis storage and the same namespace
curl -fsS http://127.0.0.1:18741/readyz   # expect "storage":"redis"
curl -fsS http://127.0.0.1:18742/readyz   # expect "storage":"redis"

# Tear down; drops the ephemeral Redis data (omit -v to keep the pnpm-store volume for fast re-runs)
docker compose -f apps/collab-server/ops/docker-compose.yml down -v
```

The compose values are fixed drill-only strings bound to loopback; they must
never reach a real deployment.

## 3. Evidence summary

A CI or host evidence run is: step 1 with `--out` (archived artifact file)
plus step 2 (both `/readyz` probes reporting `storage: "redis"`), noted in
the evidence template from step 1.

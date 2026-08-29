# Backup drill evidence — [fill: environment name]

> Template — copy to `docs/release-evidence/backup-drill-<YYYY-MM-DD>-<env>.md`
> and fill **every** `[fill]` field. An unfilled or partially filled copy is
> **not** evidence and must not be cited in any claim (see
> `docs/release-evidence/CLAIM_MATRIX.md`). Delete this blockquote when done.

## Run record

| Field                    | Value                                                                   |
| ------------------------ | ----------------------------------------------------------------------- |
| Date (UTC)               | [fill: YYYY-MM-DD HH:MM]                                                |
| Operator                 | [fill: name/role of the human who ran it]                               |
| Environment              | [fill: local docker drill / staging / production]                       |
| Storage mode             | [fill: `file` or `redis`]                                               |
| Backup id / snapshot ref | [fill: id of the backup set exercised]                                  |
| Server version           | [fill: commit SHA + version]                                            |
| Commands run             | [fill: exact commands, e.g. `pnpm collab:backup:drill -- --out <path>`] |
| Verdict                  | [fill: pass / fail — copy the JSON verdict below]                       |

## Drill protocol (what a pass means)

This file only counts as evidence if **all** steps below were actually executed
in the run being recorded. Mark each step `[done]` or explain the gap.

1. **Snapshot** — the deployment's real backups were snapshotted in isolation
   (`COLLAB_DATA_DIR` tree in file mode; Redis membership + guest-recovery +
   document keys together with key-rotation metadata in Redis mode).
2. **Restore** — the snapshot was restored into a fresh server instance with
   the same secrets and Redis namespace (file mode) or restored keys (Redis
   mode).
3. **Probes** — startup log lines confirmed (`Signal Foundry collaboration
server listening on <url>` and `collaboration auth mode: <mode>`);
   `GET /healthz` and `GET /readyz` returned 200 with the intended
   `storage`/`authMode`.
4. **Data integrity** — a restored document was opened and matched topology,
   revision, and membership roles against the pre-restore record.
5. **Revocation survives restore** — a revoked member's pre-restore credential
   was refused (generic 401) and a guest recovery record could still be
   forgotten.
6. **Verdict archived** — the drill verdict JSON was archived (artifact file or
   CI log) and is reachable from this record.

## Verdict JSON (paste the archived artifact)

From `pnpm collab:backup:drill` (optionally `-- --out <path>` to write the
artifact file). Field meaning:

| Field                                    | Meaning                                           |
| ---------------------------------------- | ------------------------------------------------- |
| `schema`                                 | `collaboration-backup-drill-v1` — stable contract |
| `roomId`                                 | drill-created room, restored from the checkpoint  |
| `restored.components` / `restored.wires` | document topology after restore                   |
| `restored.editorRole`                    | membership role after restore                     |
| `revokedGuestCannotRotate`               | revoked guest credential refused rotation         |
| `status`                                 | `pass`; any failure exits non-zero instead        |

```json
[fill: paste the archived verdict JSON here]
```

## Gaps and notes

- [fill: anything not covered — e.g. Redis-mode restore tooling is
  host-specific; `backupDrill.ts` exercises the file stores only]
- [fill: follow-up actions and owners, if any]

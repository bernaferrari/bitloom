# Release scorecard

Last software review: automated gates via `pnpm steam:ship-check` / `pnpm gate1:smoke`. Evidence states are kept separate: implemented, runtime-reachable, behaviorally validated, and human-validated.
Steam **90%+ is never auto-claimed**.

There is no overall numeric product score. Source, test, and content counts
are inventory, not evidence, and cannot increase release confidence.

## Milestone status (product)

| Milestone                  | Exit criteria (summary)                                       | Status                             |
| -------------------------- | ------------------------------------------------------------- | ---------------------------------- |
| M0 Foundation              | manifest validates, monorepo builds, CI, no GPL contamination | **done** (keep green)              |
| M1 Editor core             | canvas, tools, mission dock, first-hour path                  | **done**                           |
| M2 Simulator               | four-state JS/WASM path + lab vectors                         | **done** (expand coverage ongoing) |
| M3 Collaboration           | Yjs + IDB + multi-tab                                         | **done** (shell)                   |
| M4 History & Git           | undo / versions / export                                      | **done**                           |
| M5 Components P0+          | gates/IO/clock/LED/reg + truth vectors                        | **partial** (P0 playable)          |
| M6 HDL                     | Starlark IR + VHDL structural                                 | **done** (generator depth ongoing) |
| M7 AI agents               | typed tools + proposal doc + permissions                      | **done** (shell)                   |
| M8 Logisim compat          | secure XML + classification                                   | **done** (parity incomplete)       |
| M9 Polish / parity / Steam | a11y, weighted parity, Steam humans                           | **in progress**                    |

Aligns with root `README.md` status table.

## Quality gates

| Gate            | Milestone | Description                       | Software evidence                        |
| --------------- | --------- | --------------------------------- | ---------------------------------------- |
| QG-MANIFEST     | M0        | Manifest validates against schema | `pnpm validate:manifest`                 |
| QG-CI           | M0        | CI / check pipeline               | `.github/workflows/ci.yml`, `pnpm check` |
| QG-CODEC        | M0        | Project codec round-trip          | unit / check suite                       |
| QG-GATE1        | M9        | Full teaching spine contracts     | `pnpm gate1:smoke` (560+ files)          |
| QG-SPINE        | M9        | Cert + stages stranger coaches    | `pnpm spine:smoke`                       |
| QG-I18N         | M9        | Lab coaches + mission/quiz locale | coaches 38/38, tip 61/61                 |
| QG-STEAM-HONEST | M9        | AppID 0 blocked; no fake 90%      | `pnpm steam:readiness`                   |
| QG-A11Y         | M9        | Primary flows keyboard / axe      | contract pack (expand)                   |
| QG-PARITY       | M8–M9     | Weighted Logisim parity threshold | **not met** — program ongoing            |
| QG-SECURITY     | M8        | Hardened parsers + permissions    | Logisim shell + agent permissions        |
| QG-STEAM-HUMAN  | M9        | Deck 2h + stranger N≥10           | **human only** — `STRANGER_PANEL.md`     |

## Steam ship (orthogonal)

| Item                            | Status                                 |
| ------------------------------- | -------------------------------------- |
| `pnpm steam:ship-check`         | software preflight                     |
| Real Steamworks AppID           | **blocked** (0)                        |
| Code signing / notarization     | **blocked** (`identity: null`)         |
| Achievements map + PT CSV       | ready for partner import               |
| Store EN + pt-BR drafts         | present                                |
| Support FAQ (in-app + depot md) | **software complete** — verify in pack |
| Capsule art / trailer           | checklist only                         |
| Deck 2h + stranger panel        | templates only                         |

One-pager: `apps/desktop/steam/SHIP_CHECKLIST.md`  
MIT readiness claim limits: `docs/CIRCUIT_FOUNDRY_READINESS.md`

## How to re-score

```bash
pnpm steam:ship-check
# paste .local/deck-preflight-stamp.md into Deck checklist footer after human soak
```

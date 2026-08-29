# Signal Foundry

Zen factory game **and** serious digital-systems studio: shape live information flows, **Make Chip**, raise demand, and grow from one lamp to RISC‑V computers — on one exact circuit model.

MIT 6.1910–**aligned** Academy route is optional (Gate 1 readiness). See `docs/CIRCUIT_FOUNDRY_READINESS.md` and `docs/ADR/0003-signal-foundry-product.md`. Not MIT credit or endorsement.

> **Build → watch → raise demand → redesign → Make Chip → stamp at scale.**

## Locked product decisions

| Pillar     | Choice                                           |
| ---------- | ------------------------------------------------ |
| Name       | **Signal Foundry**                               |
| World      | One recursive workbench (hierarchy), not planets |
| Demand     | Living Device + Demand Dial (display-first)      |
| Automation | Make Chip (seal → stamp → revise definition)     |
| ISA        | RISC‑V canonical                                 |
| Mastery    | Academy optional, closed-tool rigorous           |
| Truth      | One simulator for play, HDL, exams, FPGA         |

## Status (vertical slices)

| Milestone                         | Status                                                          |
| --------------------------------- | --------------------------------------------------------------- |
| M0 Foundation                     | done                                                            |
| M1 Editor core                    | done                                                            |
| M2 Simulator                      | done                                                            |
| M3 Collaboration                  | done (IDB + multi-tab)                                          |
| M4 History & Git export           | done (undo/versions/export)                                     |
| M5 Components P0+                 | partial (gates/IO/clock/led/reg + truth vectors)                |
| M6 HDL                            | done (Starlark IR + VHDL structural)                            |
| M7 AI agents                      | done (typed tools + proposal doc + permissions)                 |
| M8 Logisim compat                 | done (secure XML shell + classification; **parity incomplete**) |
| M9 Display Foundry / Steam polish | in progress                                                     |

## Locked stack

| Layer         | Choice                                         |
| ------------- | ---------------------------------------------- |
| Frontend      | TypeScript, SolidJS, Vite                      |
| Desktop       | Electron (capability-limited preload)          |
| Collaboration | Yjs + awareness + IndexedDB + BroadcastChannel |
| Simulator     | Clean-room Rust + WASM + JS engine             |
| Renderer      | Canvas 2D retained scene graph                 |
| AI            | `AgentRuntime` typed tools on proposal docs    |
| License       | MIT — no GPL Logisim-evolution code            |

## Quick start

```bash
cd ~/Downloads/logigood   # or your checkout
pnpm install
pnpm exec playwright install chromium  # once per machine for browser gates
pnpm check          # validate, typecheck, unit + rendered + critical browser tests, Rust, build
pnpm dev            # http://127.0.0.1:5173
cargo test -p simulator-core
pnpm build:wasm     # optional WASM package
```

## Monorepo

```text
apps/web                 SolidJS product (Signal Foundry)
apps/desktop             Electron + Steam shell
packages/*               shared libraries (@signal-foundry/* scopes — rename deferred)
crates/*                 Rust simulator + Starlark
docs/                    Specs, ADRs, milestones, tickets
```

## Product principles

- Vertical slices with real states — not empty screens
- Tests ship with behavior (`pnpm check`)
- Play and engineering share one exact truth
- Make Chip is the automation fantasy; demand creates bottlenecks
- AI never edits raw project JSON / `.circ` under normal operation
- Nothing disappears silently on Logisim import (classified shell — **not** full Logisim-evolution parity)
- No dark-pattern engagement systems

## Steam + MIT quality bar (honest)

Teaching spine is **in-repo product-complete** (Gate-1 → pipeline). Steam **90%+ is not claimable** from automation.

| Gate                       | Status                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| Lab coaches locale (pt-BR) | 38/38 + dock chips/status                                                                       |
| Foundry tips               | 61/61 missions                                                                                  |
| Stranger-quality contracts | via `pnpm steam:readiness` (**309+** pack)                                                      |
| Support FAQ                | **In-app** Home + Settings **collapsed** (Show answers); deep link `/#support` + depot markdown |
| gate1 / spine smoke        | `pnpm gate1:smoke` (**850+** contract files / **1545+** tests) · `pnpm spine:smoke`             |
| Steam AppID                | **0** until partner sets real ID                                                                |
| Signing / notarization     | not configured (`identity: null`)                                                               |
| Deck 2h + stranger N≥10    | human — templates in `apps/desktop/steam/`                                                      |

```bash
pnpm steam:ship-check    # gate1 + spine + deck stamp + readiness
pnpm deck:preflight      # pasteable stamp (not a Deck pass)
pnpm steam:appid <ID> --env   # real Steamworks AppID only
```

One-pager: [`apps/desktop/steam/SHIP_CHECKLIST.md`](./apps/desktop/steam/SHIP_CHECKLIST.md)  
Steam ops README: [`apps/desktop/steam/README.md`](./apps/desktop/steam/README.md)  
Quality bar: [`apps/web/docs/STEAM_MIT_QUALITY_BAR.md`](./apps/web/docs/STEAM_MIT_QUALITY_BAR.md)  
Stranger panel: [`apps/desktop/steam/STRANGER_PANEL.md`](./apps/desktop/steam/STRANGER_PANEL.md)  
Support FAQ (depot): [`apps/desktop/steam/SUPPORT_FAQ.md`](./apps/desktop/steam/SUPPORT_FAQ.md)

## License

MIT — see [LICENSE](./LICENSE).

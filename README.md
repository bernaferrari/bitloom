# Signal Foundry *(working title — rename pending)*

One circuit artifact and one simulator truth, presented through three focused experiences:

- **Play** — make a machine work, then make it scale under real workload.
- **Studio** — design, inspect, simulate, import, and share digital systems.
- **Classroom** — assign, test, and submit the same circuit with honest evidence.

The current title collides with another Steam game and is not locked. The screened working-name recommendation is **Relay Garden — Build machines. Grow reliable systems.** See [`docs/product-name-availability-research.md`](./docs/product-name-availability-research.md). **Make Chip** remains product vocabulary.

> **Build → observe → predict → test → Make Chip → run workload → raise demand → redesign.**

## Current workshop experience: Forge

The current React circuit workshop and learning campaign live in `apps/forge`.
Run `pnpm dev:forge` to open it at `http://127.0.0.1:5180`, `pnpm build:forge`
for its production build, and `pnpm test:forge` for its tests.

The Solid Studio described below remains in `apps/web`, with a separate project/simulator
model and the verified physical-board/KiCad exchange. Forge's **Board preview** is a
generated teaching visualization. Connecting these models through verified logical ports,
package pins, and physical nets is capability work still ahead; camera switching is not
that conversion. [Forge's design direction](./apps/forge/DESIGN.md) records this boundary.

## Product architecture

| Pillar | Decision |
| --- | --- |
| Artifact | One versioned circuit project across every experience |
| Truth | One simulator contract for Play, Studio, Classroom, HDL, and FPGA paths |
| Experiences | Play, Studio, and Classroom use distinct presentation and permissions |
| World | One recursive workbench; hierarchy is the world |
| Workload | Living Device + a finite, transaction-backed Demand order |
| Automation | Make Chip: seal → stamp → revise definition |
| ISA | RISC‑V is the canonical programmable path |

The complete decision is recorded in [`docs/ADR/0004-one-core-three-experiences.md`](./docs/ADR/0004-one-core-three-experiences.md).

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
| M9 Product experience redesign   | Play/Studio/Classroom vertical loop implemented; brand pending  |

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
apps/web                 SolidJS product: Play, Studio, Classroom
apps/desktop             Electron + Steam shell (brand rename pending)
packages/*               shared libraries (@signal-foundry/* scopes — rename deferred)
crates/*                 Rust simulator + Starlark
docs/                    Specs, ADRs, milestones, tickets
```

## Product principles

- Vertical slices with real states — not empty screens
- Tests ship with behavior (`pnpm check`)
- Play, Studio, and Classroom share one exact project and simulator contract
- Make Chip is the automation fantasy; finite demand exposes causal bottlenecks
- AI never edits raw project JSON / `.circ` under normal operation
- Nothing disappears silently on Logisim import (classified shell — **not** full Logisim-evolution parity)
- No dark-pattern engagement systems

## Release quality bar (honest)

Automated correctness is strong, but public-launch quality is not claimable from automation alone. The colliding product name, real Steam AppID, signing/notarization, hardware runs, and novice/educator studies remain external gates.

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

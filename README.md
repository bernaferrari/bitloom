# Circuit Studio (Circuit Foundry)

MIT 6.1910–**aligned** readiness path (Signal Foundry / Gate 1). See `docs/CIRCUIT_FOUNDRY_READINESS.md`. Not MIT credit or endorsement.


Browser-first, collaborative circuit design platform — a better Logisim for 2026.
Figma-inspired UX, clean-room simulator, Yjs collaboration, safe AI tools, and
Logisim compatibility as a formal program.

> **Active workspace:** `~/Documents/logigood`  
> (If `~/Downloads/logigood` is TCC-locked on macOS, use Documents.)

## Status (vertical slices)

| Milestone | Status |
|---|---|
| M0 Foundation | done |
| M1 Editor core | done |
| M2 Simulator | done |
| M3 Collaboration | done (IDB + multi-tab) |
| M4 History & Git export | done (undo/versions/export) |
| M5 Components P0+ | partial (gates/IO/clock/led/reg + truth vectors) |
| M6 HDL | done (Starlark IR + VHDL structural) |
| M7 AI agents | done (typed tools + proposal doc + permissions) |
| M8 Logisim compat | done (secure XML shell + classification) |
| M9 Polish / full parity | in progress |

## Locked stack

| Layer | Choice |
|---|---|
| Frontend | TypeScript, SolidJS, Vite |
| Desktop | Electron (capability-limited preload) |
| Collaboration | Yjs + awareness + IndexedDB + BroadcastChannel |
| Simulator | Clean-room Rust + WASM + JS engine |
| Renderer | Canvas 2D retained scene graph |
| AI | `AgentRuntime` typed tools on proposal docs |
| License | MIT — no GPL Logisim-evolution code |

## Quick start

```bash
cd ~/Documents/logigood
pnpm install
pnpm check          # validate manifest, typecheck, test, rust tests, build
pnpm dev            # http://127.0.0.1:5173
cargo test -p simulator-core
pnpm build:wasm     # optional WASM package
```

## Monorepo

```text
apps/web                 SolidJS product
apps/desktop             Electron shell
packages/core            IDs, schema, Result
packages/project-model   Codec + Git folder export
packages/collab          Yjs circuit docs, awareness, undo, versions
packages/renderer        Canvas2D scene graph
packages/components      P0(+ ) component catalog
packages/simulator-js    Browser four-state engine
packages/hdl             Starlark (starlark-rust WASM) + VHDL/Verilog export
packages/starlark-wasm   WASM bindings for starlark-rust generator runtime
crates/starlark-runtime  Hermetic Starlark builtins (place/connect/gates)
crates/starlark-wasm     wasm-bindgen crate
packages/agent-runtime   Safe AI tools / proposal workflow
packages/logisim-compat  Secure .circ parse + classification
packages/ui              Shared Solid UI
crates/simulator-core    Rust simulator
crates/simulator-wasm    wasm-bindgen API
docs/                    Specs, ADRs, milestones, tickets
```

## Product principles

- Vertical slices with real states — not 82 empty screens
- Tests ship with behavior (`pnpm check`)
- AI never edits raw project JSON / `.circ` under normal operation
- Nothing disappears silently on Logisim import
- Transient sim/presence state never enters durable Yjs snapshots


## Steam + MIT quality bar (honest)

Teaching spine is **in-repo product-complete** (Gate-1 → pipeline). Steam **90%+ is not claimable** from automation.

| Gate | Status |
|---|---|
| Lab coaches locale (pt-BR) | 38/38 + dock chips/status |
| Foundry tips | 61/61 missions |
| Stranger-quality contracts | via `pnpm steam:readiness` (**294+** pack) |
| Support FAQ | **In-app** Home + Settings **collapsed** (Show answers); deep link `/#support` + depot markdown |
| gate1 / spine smoke | `pnpm gate1:smoke` (**838+** contract files / **1488+** tests) · `pnpm spine:smoke` |
| Steam AppID | **0** until partner sets real ID |
| Signing / notarization | not configured (`identity: null`) |
| Deck 2h + stranger N≥10 | human — templates in `apps/desktop/steam/` |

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

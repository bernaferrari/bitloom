# M2 completion report

**Date:** 2026-07-14  
**Status:** Exit criteria met for vertical sim slice

## Implemented

| ID                         | Evidence                                    |
| -------------------------- | ------------------------------------------- |
| E-020 Rust four-state core | `cargo test -p simulator-core` 5/5          |
| E-021 WASM bindings        | `wasm-pack` → `packages/simulator-wasm/pkg` |
| E-022 Live probes + run    | Browser Run sim; probes panel; input toggle |

## Design notes

- Browser default path uses `@signal-foundry/simulator-js` (same semantics as Rust) so editor works without blocking on WASM load.
- Rust/WASM available for native/CLI/worker parity next.
- Sim state is transient — not written to Yjs.

## Browser smoke

- Seeded A → NOT → Y
- Run sim → Settled in 2 deltas
- Probes: input net `0`, inverted net `1`

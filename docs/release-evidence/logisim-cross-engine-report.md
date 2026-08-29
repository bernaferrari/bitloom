# Logisim cross-engine differential report

> **Template status**: generated from `test-vectors/logisim/cross-engine-expectations.json`.
> The Rust harness (`crates/simulator-core/tests/parity_fixtures.rs`) and the TS
> module (`packages/logisim-compat/src/crossEngine.test.ts`) both read that same
> file, so this table cannot drift from what the tests enforce. Update the JSON,
> then update this table to match.

- **Measured**: 2026-08-25
- **Scope**: differential agreement between the production JS engine
  (`packages/simulator-js`), the JS truth/timing runner
  (`packages/logisim-compat/src/truth.ts`), and the Rust scalar engine
  (`crates/simulator-core`) on the useful-subset matrix fixtures.
- **Clean-room statement**: expectations are newly authored from each fixture's
  own wiring and documented gate semantics. No Logisim-evolution source code or
  reference output was consulted.
- **Fail-closed statement**: unsupported or approximated constructs are never
  silently remapped onto an engine gate to make a row pass; they appear as
  explicit skips below.

## Summary

| Engine leg                                               | Concrete rows                | Skips                        | Source of truth                                   |
| -------------------------------------------------------- | ---------------------------- | ---------------------------- | ------------------------------------------------- |
| Rust scalar engine (`Engine::settle`)                    | 40                           | 5                            | `cross-engine-expectations.json` `rows` / `skips` |
| JS engine (`JsEngine.settle`)                            | 40                           | 5                            | same file                                         |
| JS truth runner (`runImportedTruth`/`runImportedTiming`) | 33 legs (25 truth, 8 timing) | rows without a `truth` block | same file                                         |
| Packed layers (`packed_and` vs `packedAnd`, 8-bit)       | 1 (`bus-width8-and`)         | —                            | `packed` section                                  |

## Per-fixture results

Legend: **pass** = concrete differential exercised on all claimed legs;
**skip** = outside the supported subset, with reason.

| Matrix id                    | Category fixture path | JS                        | Truth runner                                                                             | Rust                       | Notes                                                                   |
| ---------------------------- | --------------------- | ------------------------- | ---------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| comb-not | combinational | pass | pass (truth) | pass | 2 vectors via NOT/NOT |
| comb-and | combinational | pass | pass (truth) | pass | 4 vectors via AND/AND |
| comb-or | combinational | pass | pass (truth) | pass | 4 vectors via OR/OR |
| comb-xor | combinational | pass | pass (truth) | pass | 4 vectors via XOR/XOR |
| comb-nand | combinational | pass | pass (truth) | pass | 4 vectors via NAND/NAND |
| comb-nor | combinational | pass | pass (truth) | pass | 4 vectors via NOR/NOR |
| comb-xnor | combinational | pass | pass (truth) | pass | 4 vectors via XNOR/XNOR |
| comb-and-or | combinational | pass | pass (truth) | pass | 16 vectors via OR/OR |
| comb-mux | combinational | pass | skip | pass | 8 vectors via MUX2/MUX2 |
| approx-constant | combinational | skip | skip | skip | Constant imports as classification 'approximated' (fail-closed); no engine claims it, so any differential would silently legitimize the approximation |
| comb-pla | combinational | pass | pass (truth) | pass | 5 vectors via Pla/PLA |
| bus-width8-and | buses/widths | skip (packed `packedAnd`) | skip | skip (packed `packed_and`) | 8-bit bus evaluation ('multi-bit-evaluation') is not claimed by the scalar engines; the honest differential for this fixture runs through the packed layers (see top-level 'packed.bus-width8-and') (packed layer owns the differential) |
| bus-splitter | buses/widths | pass | pass (truth) | pass | 3 vectors via Splitter/SPLITTER |
| bus-tunnel | buses/widths | pass | pass (truth) | pass | 3 vectors via Input/INPUT |
| bus-bit-extender | buses/widths | pass | pass (truth) | pass | 4 vectors via BitExtender/BITEXTENDER |
| seq-register | sequential | pass | pass (timing steps) | pass | 5 steps via Dff/REGISTER |
| seq-d-flipflop | sequential | pass | pass (timing steps) | pass | 5 steps via Dff/REGISTER |
| seq-t-flipflop | sequential | pass | skip | pass | 6 steps via Tff/TFF |
| clock-led | clocks | pass | pass (timing steps) | pass | 3 steps via Input/INPUT |
| clock-unconnected | clocks | pass | skip | pass | 1 vector via Buf/PROBE |
| mem-ram | memory | pass | pass (timing steps) | pass | 9 steps via Ram8/RAM8 |
| mem-rom | memory | pass | pass (truth) | pass | 5 vectors via Rom4/ROM4 |
| mem-counter | memory | pass | pass (timing steps) | pass | 10 steps via Counter/COUNTER |
| existing-supported-roundtrip | hierarchy | pass | skip | pass | 2 vectors via And/AND |
| existing-multi-circuit | hierarchy | pass | skip | pass | 2 vectors via And/AND |
| hier-subcircuit-attr | hierarchy | pass | skip | pass | 1 vector via And/AND |
| tri-controlled-buffer | tri-state/contention | pass | pass (truth) | pass | 6 vectors via ControlledBuffer/TRI |
| tri-transmission-gate | tri-state/contention | skip | skip | skip | 'Transmission Gate' is unmapped/fail-closed |
| tri-pull-resistor | tri-state/contention | pass (native `PULL` gate) | skip | pass (fixed-drive Input) | 1 vector via Input/PULL |
| labels-facing | labels/attributes | pass | pass (truth) | pass | 2 vectors via NOT/NOT |
| labels-circuit-attrs | labels/attributes | pass | pass (truth) | pass | 2 vectors via Buf/LED |
| existing-opaque-payload | labels/attributes | skip | skip | skip | Opaque payload fixture; unsupported by design |
| io-led-probe | I/O | pass | pass (truth) | pass | 2 vectors via Buf/PROBE |
| io-button | I/O | pass | pass (truth) | pass | 3 vectors via Input/INPUT |
| io-hex-digit | I/O | pass | pass (truth) | pass | 3 vectors via Input/INPUT |
| io-tty | I/O | skip | skip | skip | TTY is a pure output sink like the Hex Digit Display, but unlike hex this fixture drives it with a 7-bit bus (Pin width=7), and the scalar engines deliberately do not evaluate multi-bit buses — that differential belongs to the packed layers |
| comb-xor-parity3 | combinational | pass | pass (truth) | pass | 5 vectors via XOR/XOR |
| comb-fourstate-or-and | combinational | pass | pass (truth) | pass | 6 vectors via AND/AND |
| comb-adder | combinational | pass | pass (truth) | pass | 7 vectors via Adder/ADDER |
| comb-comparator | combinational | pass | pass (truth) | pass | 6 vectors via Comparator/COMPARATOR |
| comb-odd-parity | combinational | pass | pass (truth) | pass | 7 vectors via OddParity/ODDPARITY |
| comb-demux12 | combinational | pass | pass (truth) | pass | 6 vectors via Demux/DEMUX |
| seq-jk-flipflop | sequential | pass | pass (timing steps) | pass | 17 steps via Jkff/JKFF |
| seq-sr-flipflop | sequential | pass | pass (timing steps) | pass | 10 steps via Sr/SR |
| seq-shift-register | sequential | pass | pass (timing steps) | pass | 10 steps via ShiftReg4/SHIFTREG4 |

Totals: **40 concrete rows, 5 explicit skips, 45 matrix ids accounted for.**

## How to regenerate

1. Run `cargo test -p simulator-core --test parity_fixtures` — prints the skip
   ledger with reasons and asserts >=20 concrete rows and full 45-id coverage.
2. Run `pnpm vitest run packages/logisim-compat/src/crossEngine.test.ts` —
   asserts JS-engine, truth-runner, and skip-honesty legs against the same JSON.
3. If either gate fails, fix the engine or the expectation — never weaken the
   shared expectations file to force a pass.

## Known gaps

- WASM engine traces are out of scope for this report; the packed-layer leg
  covers `bus-width8-and` but no end-to-end WASM run is claimed yet.
- Sequential fixtures compare settled Q after each applied vector, not
  transport-delay timing waveforms.
- Rows whose import classification is `mixed`/`unsupported` remain skips until
  a component gains an exact mapping plus a matrix-row update per plan 003's
  maintenance rule.

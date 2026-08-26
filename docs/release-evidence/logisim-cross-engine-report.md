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
| Rust scalar engine (`Engine::settle`)                    | 23                           | 22                           | `cross-engine-expectations.json` `rows` / `skips` |
| JS engine (`JsEngine.settle`)                            | 23                           | 22                           | same file                                         |
| JS truth runner (`runImportedTruth`/`runImportedTiming`) | 16 legs (13 truth, 3 timing) | rows without a `truth` block | same file                                         |
| Packed layers (`packed_and` vs `packedAnd`, 8-bit)       | 1 (`bus-width8-and`)         | —                            | `packed` section                                  |

## Per-fixture results

Legend: **pass** = concrete differential exercised on all claimed legs;
**skip** = outside the supported subset, with reason.

| Matrix id                    | Category fixture path | JS                        | Truth runner                                                                             | Rust                       | Notes                                                                   |
| ---------------------------- | --------------------- | ------------------------- | ---------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| comb-not                     | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-and                     | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-or                      | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-xor                     | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-nand                    | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-nor                     | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-xnor                    | combinational         | pass                      | pass (truth)                                                                             | pass                       | full truth table                                                        |
| comb-and-or                  | combinational         | pass                      | pass (truth)                                                                             | pass                       | 16/16 vectors, two AND into OR                                          |
| comb-mux                     | combinational         | pass                      | skip — `ports.ts` does not model C-MUX2; import stays fail-closed                        | pass                       | 8 vectors via MUX2/Mux2                                                 |
| approx-constant              | combinational         | skip                      | skip                                                                                     | skip                       | Constant is classified _approximated_; no engine claims it              |
| unsupported-pla              | combinational         | skip                      | skip                                                                                     | skip                       | PLA unsupported at import by design                                     |
| bus-width8-and               | buses/widths          | pass (packed `packedAnd`) | skip — multi-bit evaluation not claimed                                                  | pass (packed `packed_and`) | 4 packed 8-bit vectors                                                  |
| bus-splitter                 | buses/widths          | skip                      | skip                                                                                     | skip                       | Splitter fail-closed mixed                                              |
| bus-tunnel                   | buses/widths          | skip                      | skip                                                                                     | skip                       | Tunnel fail-closed mixed                                                |
| bus-bit-extender             | buses/widths          | skip                      | skip                                                                                     | skip                       | Bit Extender fail-closed mixed                                          |
| seq-register                 | sequential            | pass                      | pass (timing steps)                                                                      | pass                       | posedge capture/hold sequence                                           |
| seq-d-flipflop               | sequential            | pass                      | skip — imports as _approximated_ C-REGISTER                                              | pass                       | engine-level DFF semantics only; import/export stay fail-closed         |
| seq-t-flipflop               | sequential            | pass                      | skip — mapping to C-REGISTER would capture instead of toggle (the flagged approximation) | pass                       | Tff/TFF toggle semantics compared at engine level                       |
| clock-led                    | clocks                | pass                      | pass (timing steps)                                                                      | pass                       | clock modeled as level-driven source through LED observer               |
| clock-unconnected            | clocks                | pass                      | skip — floating probe net has no fixture-derived expectation                             | pass                       | undriven node reads X in both engines                                   |
| mem-ram                      | memory                | skip                      | skip                                                                                     | skip                       | RAM unmapped                                                            |
| mem-rom                      | memory                | skip                      | skip                                                                                     | skip                       | ROM unsupported                                                         |
| mem-counter                  | memory                | skip                      | skip                                                                                     | skip                       | Counter unmapped                                                        |
| existing-supported-roundtrip | hierarchy             | pass                      | skip — hierarchy never silently flattened                                                | pass                       | X propagation through child AND fan-in                                  |
| existing-multi-circuit       | hierarchy             | pass                      | skip — hierarchy + bus width                                                             | pass                       | X propagation through child AND fan-in                                  |
| hier-subcircuit-attr         | hierarchy             | pass                      | skip — subcircuit reference                                                              | pass                       | fully undriven child AND reads X                                        |
| tri-controlled-buffer        | tri-state/contention  | skip                      | skip                                                                                     | skip                       | Controlled Buffer unmapped; remapping to TRI would approximate silently |
| tri-transmission-gate        | tri-state/contention  | skip                      | skip                                                                                     | skip                       | Transmission Gate unmapped                                              |
| tri-pull-resistor            | tri-state/contention  | pass (native `PULL` gate) | skip — Pull Resistor unmapped at import                                                  | pass (fixed-drive Input)   | pull=1 alone drives the net to 1                                        |
| labels-facing                | labels/attributes     | pass                      | pass (truth)                                                                             | pass                       | attributes must not perturb NOT semantics                               |
| labels-circuit-attrs         | labels/attributes     | pass                      | pass (truth)                                                                             | pass                       | LED output wired straight from input                                    |
| existing-opaque-payload      | labels/attributes     | skip                      | skip                                                                                     | skip                       | opaque payload unsupported by design                                    |
| io-led-probe                 | I/O                   | pass                      | pass (truth)                                                                             | pass                       | LED and Probe observe one net                                           |
| io-button                    | I/O                   | skip                      | skip                                                                                     | skip                       | Button unmapped                                                         |
| io-hex-digit                 | I/O                   | skip                      | skip                                                                                     | skip                       | Hex Digit Display unmapped                                              |
| io-tty                       | I/O                   | skip                      | skip                                                                                     | skip                       | TTY unmapped                                                            |
| comb-xor-parity3             | combinational         | pass                      | pass (truth)                                                                             | pass                       | 5 vectors, chained XOR odd parity                                       |
| comb-fourstate-or-and      | combinational         | pass                      | pass (truth)                                                                             | pass                       | AND/OR X-dominance four-state vectors                                   |
| comb-adder                   | combinational         | skip                      | skip                                                                                     | skip                       | Adder parsed but classified unsupported at import                        |
| comb-comparator              | combinational         | skip                      | skip                                                                                     | skip                       | Comparator parsed but classified unsupported at import                   |
| comb-odd-parity              | combinational         | skip                      | skip                                                                                     | skip                       | Odd Parity Gate parsed but classified unsupported at import              |
| comb-demux12                 | combinational         | skip                      | skip                                                                                     | skip                       | Demultiplexer parsed but classified unsupported at import                |
| seq-jk-flipflop              | sequential            | skip                      | skip — imports as _approximated_ C-REGISTER                                              | skip                       | engine-level Jkff exists but the import mapping stays fail-closed        |
| seq-sr-flipflop              | sequential            | skip                      | skip                                                                                     | skip                       | SR Flip-Flop parsed but classified unsupported at import                 |
| seq-shift-register           | sequential            | skip                      | skip                                                                                     | skip                       | Shift Register parsed but classified unsupported at import               |

Totals: **23 concrete rows, 22 explicit skips, 45 matrix ids accounted for.**

## How to regenerate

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

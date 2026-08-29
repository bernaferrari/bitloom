# Measured Logisim supported subset

This document records a **measured supported subset** of Logisim-compatible
circuits. It is **not** a full Logisim or Logisim-evolution parity claim.

Evidence lives in:

- `test-vectors/logisim/useful-subset.matrix.json`
- `test-vectors/logisim/useful-subset.matrix.schema.json`
- `test-vectors/logisim/fixtures/*.circ`
- `packages/logisim-compat/src/__fixtures__/` (three existing package fixtures reused by the matrix)
- `scripts/check-logisim-matrix.mjs`
- `packages/logisim-compat/src/useful-subset.matrix.test.ts`

Every matrix row has provenance. New fixtures were authored 2026-08-25 for
Signal Foundry and are MIT-licensed. The three existing package fixtures are
reused in place and remain MIT-licensed work authored for this repository.

## How a row is classified

Import class is derived from the clean-room parser, not from marketing language:

| Class         | Meaning                                                                                                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supported`   | Every component is `exact` or `equivalent`. No opaque children, invalid wires, or opaque project/circuit elements. Supported-subset export succeeds.                                           |
| `mixed`       | At least one mapped `exact`/`equivalent` object and at least one blocking construct (`unsupported`, `approximated`, `opaque_preserved`, invalid wire, or opaque element). Export fails closed. |
| `unsupported` | Nothing in the useful subset; blocking constructs remain visible in the import report. Export fails closed.                                                                                    |

Round-trip policy is `exact` only when export can preserve semantics. Otherwise
it is `reject`. The exporter still refuses approximated, opaque, and unsupported
components.

## What the matrix currently measures

Supported combinational rows with committed truth tables: `NOT`, `AND`, `OR`,
`XOR`, `NAND`, `NOR`, `XNOR`, and a two-level AND-OR network. Supported
sequential/clock rows with committed traces: a rising-edge register and a clock
driving an LED. Labels, facing, circuit attributes, pins, LEDs, and probes are
in the measured subset when they map to `exact`/`equivalent` components.

Honest gaps, recorded as mixed or unsupported rather than approximated traces:

- Multiplexer import maps, but port geometry is not evaluated. No mux truth is claimed.
- Width attributes parse and round-trip. Multi-bit evaluation is not claimed.
- Splitter, tunnel, and bit extender remain unmapped.
- `D Flip-Flop`, `T Flip-Flop`, and `Constant` are classified `approximated` and cannot export.
- RAM, ROM, and Counter are unmapped. No memory traces are claimed.
- Hierarchy parses and exports. It is not flattened for the JS smoke.
- Controlled Buffer, Transmission Gate, Pull Resistor, Button, Hex Digit Display, and TTY stay unmapped and fail closed on export.
- Opaque children, unknown tags, and invalid wires stay visible and block export.

## Cross-engine status

This evidence step measures parser classification, fail-closed export, and the
existing JS import evaluator in `packages/logisim-compat`. It does **not** claim
independent Rust/WASM agreement or a Logisim CLI oracle. Combinational supported
rows with `expectedTruth` are smoked through `runImportedTruth`. Sequential and
clock rows with `expectedTrace` are smoked through `runImportedTiming`. Rows
without claimed vectors are classified instead of inventing behavior.

A deliberately inverted inverter vector is asserted to fail in the package test
and is not committed.

## What this does not say

Do not read this file, the matrix title, or a passing test count as full
Logisim parity. The measured subset is the set of rows classified `supported`
with an `exact` round-trip and, where present, a matching JS truth or trace.
Everything else is mixed, unsupported, or explicitly unlistable.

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

The original August 25 gap list was superseded by the expanded matrix. Current
parser mappings include bounded mux/demux, adder, comparator, splitter, tunnel,
zero/sign extender, ROM4, RAM8, two-bit counter, and four-bit shift-register cases.
ROM4 requires two address bits and one data bit; RAM8 requires three address bits
and one data bit. Those mappings do not cover arbitrary packed memories.

## Limits of this evidence

- Matrix classification and semantic IR round-trip are separate from executable
  editor import. Preserving an XML attribute does not prove that the native editor
  applies it correctly.
- Several port layouts in `packages/logisim-compat/src/ports.ts` are explicitly
  fixture-specific. Splitter and extender fixtures use separate scalar bit ports;
  they do not prove ordinary Logisim packed-wire geometry.
- The application now resolves external NOT, buffer, LED, probe and two-input AND/OR/XOR/NAND/NOR/XNOR
  geometry before generating native placements. `externalPorts.ts` is checked
  against 111 port measurements from the pinned 4.1.0 binary. T joins connect;
  crossings without endpoints remain separate. Packed, multi-input, and other
  unverified appearances produce a visible placement failure. Active-low LEDs also
  fail visibly until their display behavior has a native mapping. Both classic
  `output=true` and modern `type=output` pin declarations are recognized; conflicting
  declarations and bidirectional pins remain unsupported.
- External routes are rebuilt between native pins with explicit endpoint identities.
  The report discloses this layout change and that loose wire sketches remain in
  the parsed report rather than the placed board. This is electrical conversion,
  not exact layout preservation.
- Share offers two `.circ` exports. The native round-trip extension
  (`signal-foundry-geometry="native-v1"`) preserves wire paths and explicit pin
  references when reopened here. Standard Logisim export supports scalar input
  and output pins plus NOT, Buffer, AND, OR, XOR, NAND, NOR, and XNOR. It uses
  measured anchors, standard Wiring/Gates libraries, normalized pin names, and a
  new layout: east-facing components in a row with separate wire rows below.
  Unsupported components block this export instead of disappearing. Native
  geometry remains available through the separate round-trip action.
- `scripts/check-studio-logisim-export.mts` invokes the actual standard exporter
  and checks 40 vectors in the pinned external engine, including fan-out,
  reconvergence, and independent crossing paths. The browser download/reopen XOR
  flow passes all four rows; that downloaded file was also checked in Logisim.
  Packed buses, sequential components, LED/probe export, hierarchy, timing
  equivalence, and large-circuit layout quality are not established by this leg.
- Hierarchy parses and exports in the project IR. The compatibility placeables
  include the main circuit only, and the truth runner does not flatten hierarchy.
- Unsupported, approximated, opaque, and invalid constructs remain visible and
  block supported-subset export/automatic placement.

## Cross-engine status

`test-vectors/logisim/cross-engine-expectations.json` and
`docs/release-evidence/logisim-cross-engine-report.md` describe the additional
production JS and Rust scalar differential checks, plus a packed AND primitive
check. The engine legs use authored netlists; agreement does not independently
validate conversion of every external circuit's geometry into those netlists.

The five pinned real-project files remain mixed/rejected; see
`docs/release-evidence/logisim-real-corpus-report.md`. That report also records the
blocked Logisim-evolution CLI attempt.

A separate public-API headless probe now establishes external-engine agreement
for 112 scalar combinational vectors: NOT, Buffer, AND, OR, XOR, NAND, NOR, and
XNOR in four orientations. `scripts/check-logisim-truth-reference.mjs` checks the
pinned 4.1.0 binary against `test-vectors/logisim/reference-truth.json`; the editor
import test executes the same file and vectors through actual native placement
and the production JS netlist. See `scripts/logisim-reference/README.md` for the
command and limits. This does not establish standard export, sequential, packed,
hierarchical, or five-real-project-corpus parity. The separate standard exporter
check above supplies bounded scalar export evidence.

A deliberately inverted inverter vector is asserted to fail in the package test
and is not committed.

## What this does not say

Do not read this file, the matrix title, or a passing test count as full
Logisim parity. The measured subset is the set of rows classified `supported`
with an `exact` round-trip and, where present, a matching JS truth or trace.
Everything else is mixed, unsupported, or explicitly unlistable.

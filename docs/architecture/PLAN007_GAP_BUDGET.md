# Plan007 engineering gap and budget

Recorded 2026-08-10 before packed-vector implementation. This document is a baseline and a stop
condition: metadata, UI labels, or category fixtures do not count as packed simulation parity.

## Current boundary

| Layer             | Current source truth                                                                                                         | V2 gap                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Shared model      | `packages/core/src/schema.ts` defines one scalar `LogicValue`.                                                               | Add one canonical packed value and width contract; keep the scalar alias for V1 compatibility.               |
| Component catalog | `PinDef.bitWidth` is optional, but `catalog.ts` assigns it to zero pins.                                                     | Real bus-bearing definitions must declare widths or a typed width parameter.                                 |
| Document/wires    | Yjs wires persist optional `bitWidth`; commands can set or clear it.                                                         | Width must derive from typed endpoints/net IR and be validated at import and mutation boundaries.            |
| JS simulator      | Packed operators/state/netlist/timing engines are executable; the flat execution IR remains normalized for the engines.      | Route every production document through the canonical packed hierarchy where capability negotiation permits. |
| Rust/WASM         | Native packed representation, strict canonical hierarchy parser, independent elaborator, and differential runners are green. | Keep the canonical schema and WASM capability surface synchronized as production coverage expands.           |
| Renderer          | `LogicValue` admits arbitrary strings; wire width is presentational metadata.                                                | Typed packed summaries, zoom-stable bus strokes, bit/radix presentation, and no arbitrary string values.     |
| Editor            | Connection validation compares numeric endpoint widths, which currently default to one.                                      | Catalog-backed endpoints, explicit adapters, navigable ERC findings, and truthful bus tools.                 |
| Logisim           | Parser has no width/data-bit mapping.                                                                                        | Import widths and classify exact/equivalent/approximated/unsupported vector behavior.                        |
| HDL               | Export views reserve a numeric width but scalar exporters dominate.                                                          | Typed packed IR, declared ranges, signedness policy, import round trips, and tool-backed syntax/equivalence. |

Inventory command:

```sh
rg -l '"0" \| "1" \| "X" \| "Z"|type Logic(Value)?' packages apps/web/src crates | wc -l
rg -l '\bbitWidth\b' packages apps/web/src crates | wc -l
rg -o '\bbitWidth\b' packages apps/web/src crates | wc -l
rg -n 'bitWidth\s*:' packages/components/src/catalog.ts | wc -l
```

Baseline result: 13 scalar-type files; 15 files and 93 occurrences of `bitWidth`; zero catalog
assignments. V1 occurs in 13 files and remains a supported compatibility fixture. The current
packed boundary additionally rejects legacy positional gates and normalizes strict named-port
specifications into one flat JS/Rust execution IR with stable source provenance.

## SimulationContractV2 decisions

- A bit is exactly `0`, `1`, `X`, or `Z`. A packed value is a structured `{ width, bits }` value,
  never a boundary string or JavaScript number. `bits.length` must equal `width`.
- JSON `bits[0]` is the most-significant bit and `bits[width - 1]` is bit 0. Display text follows
  the same MSB-to-LSB order. Numeric conversion is explicitly unsigned unless an operation declares
  signed interpretation.
- Widths are integers from 1 through 4096 in V2. Ordinary connections require exact equality.
  Extension, truncation, concatenation, splitting, and slicing are explicit typed operations; engines
  never silently resize.
- Resolution is independent per bit and V2 has no implicit drive strengths. `Z` is absence; equal
  known drives stay known; opposing known drives resolve to `X`; and any non-`Z` `X` contribution
  resolves to `X`. The V1 known-over-`X` rule remains confined to V1 compatibility. Results carry
  per-bit contributing driver IDs and contention classification.
- Bitwise operators preserve width. Arithmetic wraps to the declared result width. Comparisons produce
  width one. `Z` is treated as unknown by ordinary logic and arithmetic; only resolution and explicit
  tri-state operations preserve high impedance. Unknown bits propagate unless the truth table proves a
  result. Shift amount uncertainty produces `X`; shifts are logical unless the operation explicitly
  requests arithmetic right shift.
- Mux selection containing `X`/`Z` may retain only result bits identical across every possible selected
  input; other bits become `X`. Decoder unknown input makes every output `X`.
- Events use integer picoseconds and commit a complete packed value atomically. Same-timestamp drivers
  resolve as one batch. Transport pulses retain order; inertial behavior requires an explicit gate mode.
- Sequential elements sample every packed input before any same-edge commit. Synchronous reset wins at
  the sampling edge; unknown reset or ambiguous clock transition yields `X` for affected state. State
  width is invariant. RAM address, data, and control widths are explicit. An unknown read address returns
  each bit only when every possible cell agrees, otherwise `X`. An unknown write address or control
  merges every possible write/no-write outcome: only cells/bits whose possible outcomes differ become
  `X`; it is never treated as a silent no-op.
- Memory capability is bounded independently from value width. The initial JS/Rust V2 kernels expose
  `maxMemoryBits = 1048576` and reject capacity before allocating or enumerating cells.
- Hierarchy elaboration preserves stable instance/port IDs, width, bit ordering, and source provenance.
  A hierarchy width mismatch is an elaboration error, not a simulator coercion.
- Backends advertise contract version, gate/operation set, maximum width, timing, explanation,
  provenance, sequential, and memory capabilities. Selection requires the complete requested subset;
  otherwise the session uses deterministic JS fallback. Availability alone is not support.

## Differential acceptance

V2 parity requires language-neutral checkpoints for bitwise gates, mux/decoder, add/sub/compare,
logical/arithmetic shifts, concat/slice/split, register/counter, RAM, X/Z propagation, per-bit
multi-driver resolution, hierarchy, and timed pulses. JS and Rust must parse the same fixtures and
compare every action checkpoint, including values, transitions, state, and provenance. V1 fixtures run
unchanged. A category label without executable netlist/actions is not coverage.

HDL completion additionally requires packed Verilog and VHDL fixtures through installed `iverilog`,
GHDL, and Yosys gates. Missing tools fail the CI job; they are not converted to skips.

## Measured baseline and budgets

Hardware: Apple M2 Max, 32 GiB RAM, macOS Darwin 25.5.0, Node 22.23.2, pnpm 11.10.0,
Rust 1.96.0. Single warm command invocation, development TS execution; values are orientation data,
not yet a stable benchmark gate.

| Scalar BUF workload | Construction | First settle | Deltas |
| ------------------: | -----------: | -----------: | -----: |
|         1,000 gates |      1.31 ms |      2.35 ms |      3 |
|         5,000 gates |      3.18 ms |      7.30 ms |      3 |
|        10,000 gates |      4.87 ms |     11.08 ms |      3 |

Reproduce with a generated `INPUT -> BUF` workload using `JsEngine` and `performance.now()`. The
checked-in benchmark added with the packed engine must run multiple warm iterations, report median and
p95, verify output, and record runtime/hardware metadata.

Initial regression budgets:

| Surface          | Gate before Plan007 can claim scale                                                                                                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Packed simulator | Verified 1k/5k/10k mixed workloads; p95 no more than 25% above an accepted checked-in baseline on the same runner.                                                                                        |
| Renderer         | A checked-in world-space index must keep a 10k scene to at most 2k document candidates with query p95 <=5 ms. Actual Canvas paint must reach median <=16.7 ms, p95 <=25 ms, and <=1% frames over 33.3 ms. |
| Object tree      | DOM row count stays at or below 200 while keyboard navigation addresses a 10k-object document.                                                                                                            |
| Editor mutation  | Place, select, wire, undo, and ERC navigation p95 below 50 ms at 10k objects.                                                                                                                             |
| Memory           | The 10k production fixture stays below 150 MiB peak JS heap and 75 MiB retained JS heap after forced GC. Record 1k/5k scaling curves before making a linear-scaling claim.                                |
| Startup bundle   | Home must not preload the Studio route; initial JS <=600 KiB, every lazy JS chunk <=3.5 MiB, and CSS <=180 KiB.                                                                                           |

The renderer now uses a conservative 256-world-unit grid index with stable draw ordering and 96px
screen-space overscan. `pnpm benchmark:renderer` measures 500 warm queries at 1k, 5k, and 10k objects,
fails above 2k returned candidates or a 5ms p95, and records runtime/platform metadata. On the M2 Max
baseline it returned 196 candidates from the 10k scene at 0.018ms p95. Three concurrent production
browser runs recorded 120 Canvas draws from the 10k fixture at 9.6-9.8ms median, 10.3-10.6ms p95,
28.4-31.9ms max, and 0% frames over 33.3ms while retaining 2,000 document objects plus 16 fixed Living
Device scaffold objects. The same runs measured a 115.2-118.3 MiB peak JS heap during hydration and
55.8-56.9 MiB retained after forced GC, against 150 MiB and 75 MiB gates. The object tree now virtualizes
its logical rows into an 18-row overscanned DOM window; a rendered 10k-component contract proves the
DOM stays below 20 rows while `Home`, `End`, arrows, expansion, and roving focus address the full model.
The existing 1,000-component advisory is a product policy threshold, not evidence of a measured limit.

The production-browser 10k document gate is `apps/web/e2e/large-circuit-performance.spec.ts`. Three
serial runs on the same M2 Max baseline record 5.23-5.25s fallback-to-Yjs hydration, 35.4-36.3ms wire
creation p95 across 20 commands, 10.0-10.2ms placement p95, 9.2-9.5ms undo dispatch, and 435-460ms
pointer-free selection plus `End` navigation across the virtualized 30k-row component/pin/net model.
The construction-budget critical-path proxy now builds a spatially indexed wire graph instead of
comparing every gate pair. Document updates are frame-coalesced and non-document refreshes reuse the
normalized model; the previously measured placement p95 was 642ms. The test fails above 10s
hydration, 150 MiB peak heap, 75 MiB retained heap, 50ms placement/undo dispatch, 1s tree navigation,
or 20 live tree DOM rows. The 1k/5k heap curve, ERC navigation, and post-refresh visual latency are
still open gates.

Route modules are loaded independently. The production build moved from a 5.72 MiB monolithic entry
to 524 KiB of initial JavaScript (including module preloads), with 162 KiB CSS and a 3.30 MiB largest
lazy Studio chunk. Every web build runs `check-bundle-budget.mjs`, and the lazy-route browser gate proves
Home does not fetch `ProjectPage` while Home, Quiz, Analytics, and Studio all boot successfully.

## Delivery order

1. Versioned packed value/netlist types, strict parsers, operators, and cross-language vectors.
2. JS/Rust engine semantics and differential runner; WASM only after the supported subset passes.
3. Catalog/document width migration and bus editing/ERC against the canonical types.
4. Waveform/testbench and packed HDL toolchain gates.
5. Spatial index, virtualization, reproducible scale benchmarks, and deterministic interchange.

No PCB/KiCad or curriculum expansion belongs in this plan.

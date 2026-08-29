# SimulationContractV2

SimulationContractV2 is the packed four-state boundary. It does not replace the scalar
SimulationContractV1 compatibility contract. A backend may advertise V2 only for the profiles and
capabilities it passes; availability is not parity.

## Values and ordering

- A value is `{ "width": n, "bits": [...] }`, where `1 <= n <= 4096` and `bits.length == n`.
- Each bit is exactly `0`, `1`, `X`, or `Z`. Numeric or packed-string boundary values are invalid.
- JSON arrays are MSB first. Numeric bit index zero is the last array entry.
- Structural concat, slice, and split preserve `Z`. Ordinary logic, arithmetic, mux, decoder,
  register data, and shifts treat `Z` as unknown.
- Widths must match exactly. Resize, slice, concat, and split are explicit operations.

## Hierarchical netlist shape

The `packed-netlist-v2` hierarchy is strict JSON. Every gate is a discriminated union with a
canonical local `id`, named `ports`, and an explicit `config` object when the operation has
configuration. For example, an inverter is represented as
`{"id":"inv","kind":"unary","op":"not","ports":{"input":"a","output":"y"}}`;
an input uses `ports.output` plus `config.value`; a slice uses `ports.input/output` plus
`config.msb/lsb`; and a RAM uses named address/data/control ports plus
`config.addressWidth/dataWidth/initial`. Unknown fields and the legacy positional gate shape are
rejected before elaboration. Multi-output operations use named arrays (`concat.inputs` and
`split.outputs`), while exact node widths remain declared once in the module node table.

## Resolution

V2 is strengthless. `Z` contributes no drive. Equal known drives remain known, opposing known drives
resolve `X`, and any active `X` contribution resolves `X`. Resolution results contain one provenance
record per numeric bit in ascending bit-index order, which is LSB first even though value arrays are
MSB first. Driver IDs must be unique.

This intentionally corrects the V1 compatibility behavior where a known drive can win over `X`.

## State

All registers in one edge batch read the same prior snapshot and commit together. Synchronous reset
wins on a sampled edge. Ambiguous edge, reset, or enable values enumerate possible outcomes and merge
each result bit; a bit remains known only when every outcome agrees.

RAM has explicit address and data widths. The current JS and Rust kernels cap address width at 16 and
total storage at 1,048,576 bits. Limits are checked before allocation. Unknown reads merge every
possible addressed cell per bit. Unknown write address or enable merges possible write and no-write
outcomes per affected cell and bit; it is never a silent no-op.

## Executable profiles

| Profile                                |                                                                       Shared vectors | JS                 | Rust               | Production/WASM                                             |
| -------------------------------------- | -----------------------------------------------------------------------------------: | ------------------ | ------------------ | ----------------------------------------------------------- |
| `packed-operators-v1`                  |                                                                                   18 | Exact differential | Exact differential | Not routed                                                  |
| `packed-state-v1`                      |                                                                17 action checkpoints | Exact differential | Exact differential | Not routed                                                  |
| `packed-netlist-v1` schema/elaboration |                                                    1 hierarchy + 3 rejection vectors | Exact differential | Exact differential | Build-time boundary; execution consumes the elaborated form |
| `packed-netlist-v1` execution          | prior atomic/nested traces plus driven mux, add/equal, and counter production traces | Exact differential | Exact differential | WASM packaged and capability-routed in Studio               |
| Packed transport timing                |                                                       10 transitions across 3 traces | Exact differential | Exact differential | WASM packaged and available through Studio timed mode       |

`test-vectors/simulation-contract-v2-operators.json` covers bitwise gates, mux, decoder,
add/subtract/compare, shifts, concat/slice/split, X/Z propagation, and per-bit resolution provenance.
`test-vectors/simulation-contract-v2-state.json` covers simultaneous register sampling, counter
control, and conservative RAM traces with an expectation at every action.
The simulator suite also generates a deterministic seeded register-bank, counter, and RAM trace
at runtime and compares every checkpoint against the independent Rust runner; the generated trace
is evidence of broader stateful coverage, not a replacement for checked-in contract fixtures.
Packed execution has a corresponding deterministic seeded trace generator covering mixed-width
inverter, binary, and mux chains with repeated four-state input changes; every settle checkpoint is
compared against the independent Rust execution runner.
`test-vectors/simulation-contract-v2-netlist.json` proves strict canonical local IDs, exact instance
connections and widths, discriminated named gate ports, stable flat IDs, and node/gate provenance.
It does not execute the resulting netlist.
`test-vectors/simulation-contract-v2-netlist-execution.json` covers atomic packed resolution,
nonblocking registers, known and ambiguous RAM edges, input changes, and an executed nested module.
Transport timing is routed through the packed timed WASM session when the packaged capability is
available. Causal explanation remains outside this profile; the Studio explicitly switches an
explanation request to the matching JS session rather than presenting a partial WASM explanation.
`test-vectors/simulation-contract-v2-timing.json` proves same-timestamp atomic resolution, a
transport pulse shorter than its gate delay, and known plus ambiguous register/RAM edges. Event
times are non-negative JSON-safe integers. The kernel and production packed session accept transport
timing; when WASM is unavailable, the session reports a JS fallback reason in the Debug panel.

The WASM package exposes only the `packed-netlist-v1` session profile, with an explicit gate and
binary-operation set. The standalone operator and state fixtures prove the kernels but are not
advertised as separate WASM endpoints. Production does not claim that every scalar catalog entry
has a packed equivalent: mixed or unsupported documents fail closed with a diagnostic.

Studio now compiles its exact-width packed catalog into this profile and retains one WASM session
while source values change. The routed catalog includes 1/4/8-bit sources and probes, 4/8-bit logic,
explicit 8-to-4 split/concat, 8-bit mux/arithmetic/comparison/register/counter, and 16x8 RAM. Mixed
scalar/packed documents and implicit width conversion fail closed. Packed source values are Yjs
document state, so collaboration, undo/redo, project recovery, clipboard, and module folding preserve
them. This is a routed subset, not a claim that every scalar Studio component has a packed equivalent.

Packed Studio designs also export through an explicit exact-width port contract to SystemVerilog and
VHDL-2008. Exhaustive binary-domain fixtures and CI-installed Icarus/GHDL/Yosys gates validate syntax
and equivalence. Conservative unknown-control behavior remains a simulator contract and is called out
in generated HDL rather than misrepresented as portable synthesis semantics.

## Capability negotiation

A backend capability record must include contract/profile versions, operation or gate set, maximum
value width, maximum memory bits, timing mode, hierarchy, explanation, provenance, sequential, and
memory support. A session can select a backend only when every requested capability is present.
Production selects V2 only when the complete packed-netlist capability request is supported. Scalar
documents remain on V1, and unsupported or mixed designs are rejected instead of silently falling back
across semantic models.

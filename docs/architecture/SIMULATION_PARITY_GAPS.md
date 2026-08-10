# Simulation parity gaps

Generated against SimulationContractV1 vectors on 2026-08-09.

| Area                                 | JavaScript                      | Rust                                 | Required closure                                                                         |
| ------------------------------------ | ------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- |
| Combinational gates and delta chains | Executable                      | Executable                           | Keep differential gate/netlist vectors green.                                            |
| Four-state resolution                | Known value wins over lone X    | Matches contract                     | Extend from single-bit resolution to buses without changing precedence.                  |
| Gate surface                         | Broad studio gate set           | AND/OR/NOT/XOR/XNOR/INPUT/OUTPUT/BUF | Add gates incrementally behind vectors; do not map unknown gates to BUF.                 |
| Sequential                           | REGISTER/DFF/TFF/JKFF/latch/SR  | None                                 | Specify edge batching and initialization vectors, then implement.                        |
| Memory                               | ROM4/RAM8                       | None                                 | Add address/control unknown semantics and persistence vectors.                           |
| Hierarchy                            | Emits `flat-netlist-v1` fixture | Executes flattened IR                | Add a typed/versioned serializer and bit-width fixtures.                                 |
| Oscillation                          | Inverter feedback executable    | Matching preload/delta-limit result  | Add diagnostic and changed-node parity, not only the boolean flag.                       |
| Timing                               | JS time wheel and picoseconds   | None                                 | Add same-timestamp batching and transport-delay vectors before Rust work.                |
| Packaging                            | Production JS engine            | WASM package reports unavailable     | Build/package bindings only after executable vector parity; no canonical/WASM claim yet. |

All nine V1 vectors are fully specified and executable in JS. Proven JS/Rust parity is limited to six vectors: combinational AND, a two-inverter delta chain, known-driver contention, known-over-X resolution, flattened hierarchy execution, and inverter-feedback oscillation.

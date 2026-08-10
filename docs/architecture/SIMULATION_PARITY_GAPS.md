# Simulation parity gaps

Generated against SimulationContractV1 vectors on 2026-08-09.

| Area                                 | JavaScript                     | Rust                                 | Required closure                                                                                 |
| ------------------------------------ | ------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Combinational gates and delta chains | Executable                     | Executable                           | Keep differential gate/netlist vectors green.                                                    |
| Four-state resolution                | Known value wins over lone X   | X dominates                          | Change Rust resolution only after the contract vector is accepted; add `X+0` and `X+1` coverage. |
| Gate surface                         | Broad studio gate set          | AND/OR/NOT/XOR/XNOR/INPUT/OUTPUT/BUF | Add gates incrementally behind vectors; do not map unknown gates to BUF.                         |
| Sequential                           | REGISTER/DFF/TFF/JKFF/latch/SR | None                                 | Specify edge batching and initialization vectors, then implement.                                |
| Memory                               | ROM4/RAM8                      | None                                 | Add address/control unknown semantics and persistence vectors.                                   |
| Hierarchy                            | JS elaborator exists           | No elaborator                        | Share flattened netlist schema and port/width fixtures.                                          |
| Oscillation                          | Delta limit exists             | Delta limit exists                   | Add a deterministic feedback fixture and compare diagnostics.                                    |
| Timing                               | JS time wheel and picoseconds  | None                                 | Add same-timestamp batching and transport-delay vectors before Rust work.                        |
| Packaging                            | Production JS engine           | WASM package reports unavailable     | Build/package bindings only after executable vector parity; no canonical/WASM claim yet.         |

Current proven parity is limited to the three executable shared vectors: combinational AND, a two-inverter delta chain, and known-driver contention.

# Simulation parity gaps

Generated against SimulationContractV1 vectors on 2026-08-09.

| Area                                 | JavaScript                      | Rust                                 | Required closure                                                                         |
| ------------------------------------ | ------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- |
| Combinational gates and delta chains | Executable                      | Executable                           | Keep differential gate/netlist vectors green.                                            |
| Four-state resolution                | Known value wins over lone X    | Matches contract                     | Extend from single-bit resolution to buses without changing precedence.                  |
| Gate surface                         | Broad studio gate set           | AND/OR/NOT/XOR/XNOR/INPUT/OUTPUT/BUF | Add gates incrementally behind vectors; do not map unknown gates to BUF.                 |
| Sequential                           | REGISTER/DFF/TFF/JKFF/latch/SR  | DFF with synchronous reset           | Add T/JK/latch/SR vectors before exposing those gates through WASM.                       |
| Memory                               | ROM4/RAM8                       | One-bit, eight-word RAM               | Add ROM, buses, and address/control unknown semantics before widening production use.    |
| Hierarchy                            | Emits `flat-netlist-v1` fixture | Executes flattened IR                | Add a typed/versioned serializer and bit-width fixtures.                                 |
| Oscillation                          | Inverter feedback executable    | Matching preload/delta-limit result  | Add diagnostic and changed-node parity, not only the boolean flag.                       |
| Timing                               | JS time wheel and picoseconds   | Deterministic transport delays        | Extend vectors to same-timestamp conflicts and cancellation semantics.                   |
| Packaging                            | Production JS engine            | WASM package reports unavailable     | Build/package bindings only after executable vector parity; no canonical/WASM claim yet. |

All nine V1 vectors are fully specified and executable in both engines. The differential harness proves only these V1 fixtures, including one DFF edge, one RAM write/read, flattened hierarchy execution, oscillation, and a two-stage transport delay. It does not establish full gate-surface, hierarchy-elaboration, bus-width, or timing-model parity.

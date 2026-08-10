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

All nine V1 categories have executable fixtures in both engines, but category coverage is not full semantic parity. The differential harness now checks every settle checkpoint and covers simultaneous nonblocking DFF capture, hold, synchronous reset, unknown clock/reset, persistent RAM writes at two addresses, disabled writes, and unknown address/control. Hierarchy still starts from flattened input, and timing still lacks conflict/pulse vectors; those gaps must close before production WASM routing.

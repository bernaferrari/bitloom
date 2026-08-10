# Simulation parity gaps

Generated against SimulationContractV1 vectors on 2026-08-09.

| Area                                 | JavaScript                      | Rust                                 | Required closure                                                                         |
| ------------------------------------ | ------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- |
| Combinational gates and delta chains | Executable                      | Executable                           | Keep differential gate/netlist vectors green.                                            |
| Four-state resolution                | Known value wins over lone X    | Matches contract                     | Extend from single-bit resolution to buses without changing precedence.                  |
| Gate surface                         | Broad studio gate set           | AND/OR/NOT/XOR/XNOR/INPUT/OUTPUT/BUF | Add gates incrementally behind vectors; do not map unknown gates to BUF.                 |
| Sequential                           | REGISTER/DFF/TFF/JKFF/latch/SR  | DFF with synchronous reset           | Add T/JK/latch/SR vectors before exposing those gates through WASM.                       |
| Memory                               | ROM4/RAM8                       | One-bit, eight-word RAM               | Add ROM, buses, and address/control unknown semantics before widening production use.    |
| Hierarchy                            | Elaborates hierarchical V1 IR   | Elaborates hierarchical V1 IR        | Share production serializers and add recursive/bit-width/error fixtures.                 |
| Oscillation                          | Inverter feedback executable    | Matching preload/delta-limit result  | Add diagnostic and changed-node parity, not only the boolean flag.                       |
| Timing                               | JS time wheel and picoseconds   | Deterministic transport delays        | V1 proves timestamp batching and transport pulse ordering; cancellation is a later contract. |
| Packaging                            | Deterministic fallback/oracle    | Packaged capability-gated backend    | Production selects WASM only for declared scalar gates/actions and falls back to JS otherwise. |

SimulationContractV1 is explicitly scalar four-state; multi-bit buses require a later version and are unsupported by this claim. All nine V1 categories have executable fixtures in both engines, but category coverage is not full studio parity. The differential harness checks every settle checkpoint and covers simultaneous nonblocking DFF capture, hold, synchronous reset, unknown clock/reset, persistent RAM writes at two addresses, disabled writes, unknown address/control, independent hierarchy elaboration, atomic same-timestamp driver resolution, and short transport-pulse ordering. Production routing must remain capability-gated to this proven surface.

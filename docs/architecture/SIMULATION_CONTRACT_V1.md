# SimulationContractV1

SimulationContractV1 is the language-neutral behavioral boundary shared by the TypeScript and Rust simulators. It is a compatibility target, not a claim that the implementations are currently equivalent.

## Values and resolution

- A logic bit is exactly one of `0`, `1`, `X`, or `Z`.
- An undriven net resolves to `Z`; all-`Z` drivers resolve to `Z`.
- Conflicting strong `0` and `1` drivers resolve to `X`.
- A known strong value wins over an `X` contribution when there is no opposing known value. This matches the current JS teaching/runtime behavior.
- Gates treat `Z` as unknown unless the gate explicitly models tri-state behavior.

## Scheduling

- A settle operation processes deterministic delta cycles until quiescence or the 10,000-delta limit.
- Gates scheduled in one delta observe the values committed by prior deltas.
- `changed` is a stable, duplicate-free list of nodes changed during the operation; consumers must not infer evaluation order from it.
- Reaching the delta limit reports `oscillation: true`; it must not silently return a stable result.

## State and time

- Edge-triggered elements sample their inputs together on a rising clock edge and commit after sampling, matching non-blocking register semantics.
- Latches and SR elements retain state according to their gate contract. Sequential state initializes to `0` in V1.
- Memories retain written values; unknown address/control inputs propagate `X` rather than selecting an arbitrary cell.
- Timed mode uses integer picoseconds. Events at the same timestamp are resolved as one deterministic batch.
- Hierarchy is elaborated to a flat netlist before execution. Port identity and bit width must survive elaboration.

## Interface

An engine accepts a netlist, zero or more input assignments, and an execution request. A result contains `values`, `changed`, `deltas`, `oscillation`, and, for timed execution, `timePs`. Unknown gates or malformed vectors are errors, never implicit buffers.

The canonical fixtures are in `test-vectors/simulation-contract-v1.json`. Every fixture declares whether each implementation can execute it; a gap is explicit data and is not treated as parity.

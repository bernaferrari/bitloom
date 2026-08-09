# Plan 004: Establish one simulation and HDL truth

> **Executor instructions**: Treat compatibility as a scientific contract. Never claim equivalence
> without fixtures that compare outputs, timing, unknowns, and state transitions.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- packages/simulator-js packages/simulator-wasm packages/hdl crates/simulator-core crates/simulator-wasm apps/web/src/editor`

## Status

- **Priority**: P0
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: plans 001 and 002
- **Category**: correctness, architecture
- **Planned at**: commit `cea6c168`, 2026-08-09

## Why this matters

The ADR promises one simulator truth, but the app always uses `JsEngine`, WASM availability is
hardcoded false, and Rust implements only basic combinational gates. HDL export is a separate set of
conditionals. Engineers cannot trust results until these surfaces share a versioned semantic contract.

## Steps

1. Specify `SimulationContractV1`: four-state resolution, delta cycles, sequential edge semantics,
   reset/power-up, clocking, transport/inertial timing, width behavior, hierarchy, and unsupported cases.
2. Create language-neutral JSON conformance vectors for combinational, contention, sequential,
   memory, hierarchy, oscillation, and timing cases.
3. Choose the canonical runtime after benchmarking and gap analysis. Recommended default: Rust core
   compiled to WASM, with JS retained as a reference/oracle during migration.
4. Implement missing canonical semantics incrementally. Run JS/Rust differential tests on every fixture.
5. Package WASM for web and desktop with deterministic JS fallback only when the same conformance
   subset is supported. Display the active backend and limitations in diagnostics, not normal chrome.
6. Generate Verilog/VHDL/BLIF from a shared typed IR. Validate syntax with open-source parsers and run
   equivalence fixtures through an external simulator where available.
7. Version the project/netlist semantic schema and add migrations plus golden compatibility projects.

## Done criteria

- [ ] All conformance vectors pass on canonical runtime and supported fallback.
- [ ] Web simulation uses the packaged canonical backend in production builds.
- [ ] JS/Rust differential suite passes or documents intentionally unsupported cases.
- [ ] Verilog and VHDL exports compile for every supported component fixture.
- [ ] Exported behavior matches simulator vectors for combinational and sequential fixtures.
- [ ] No UI or mission code directly implements gate semantics.

## STOP conditions

- A component has ambiguous semantics not resolved by the contract.
- Migration would corrupt existing projects or silently change circuit results.
- An export target cannot faithfully represent a component; emit a structured unsupported result.


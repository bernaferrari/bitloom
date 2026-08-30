# Plan 003: Prove the useful Logisim-compatible circuit subset

> **Executor instructions**: Build evidence before expanding support. Never
> silently approximate a component or weaken fail-closed import/export behavior.

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: HIGH
- **Depends on**: Plans 001 and 002
- **Category**: correctness, interoperability, simulation
- **Evidence state**: implemented matrix, fail-closed handling, SHA-pinned MIT real-project corpus, and browser coverage for supported and mixed/unsupported workflows; official reference JAR is pinned and its headless Swing blocker is reproducible; no reference truth comparison or human validation.
- **Planned at**: commit `16f42a19`, 2026-08-21

## Why this matters

Signal Foundry has a credible clean-room simulator and a secure Logisim parser,
but it is not yet as capable as Logisim for real projects. The local catalog has
53 declared items, the compatibility suite has five test files/29 passing tests,
and the checked-in parser fixture set is small. Supported-subset export correctly
rejects opaque, approximated and unsupported constructs; parity must preserve
that honesty while broadening evidence.

## Current state

- `crates/simulator-core/src/lib.rs:1-35` exposes four-state scalar, packed,
  hierarchical and timed engines with unsafe code denied.
- `packages/simulator-js/src/engine.ts:52-88` defines the scalar gate set.
- `packages/logisim-compat/src/project.ts:21-37` bounds imports to 2 MB/50,000
  elements and rejects entity/doctype declarations.
- `packages/logisim-compat/src/project.ts:181-290` parses circuits, components,
  wires, topology and subcircuit references.
- `packages/logisim-compat/src/export.ts:56-142` fails closed for unsupported or
  semantically unsafe round trips.
- Preserve clean-room licensing: do not copy Logisim-evolution implementation.

## Scope

**In scope**:

- `test-vectors/`, simulator JS/Rust/WASM, `packages/logisim-compat`
- Studio import report, simulation execution and export integration
- Publicly redistributable or newly authored `.circ` fixtures with provenance
- Differential/equivalence reports under `docs/release-evidence/`

**Out of scope**:

- Claiming full Logisim-evolution compatibility
- UI redesign or curriculum expansion
- Approximation without a visible classification and user choice

## Steps

### Step 1: Define the useful-subset matrix

Create a machine-readable matrix for at least 30 representative circuits across
combinational logic, buses/widths, sequential state, clocks, memory, hierarchy,
tri-state/contention, labels/attributes and common I/O. For every fixture record
source/provenance, expected import class, expected truth/trace, round-trip policy
and known unsupported constructs.

**Verify**: schema validation passes and every matrix row points to a fixture
and expected-result artifact.

### Step 2: Run independent semantic comparisons

For supported rows, compare JS, Rust and production WASM traces. Where a
reference Logisim CLI can legally run in CI, compare observable truth tables or
clock traces without incorporating its code. Require exact four-state/width and
sequential-event agreement for the claimed subset.

**Verify**: a deterministic report lists pass/fail by fixture and engine; a
deliberately altered expected vector fails the gate, then is reverted.

### Step 3: Prove import-edit-export behavior

In browser tests import representative projects, inspect the classification
report, simulate, make one supported edit, export, re-import and compare circuit
topology/behavior. Unsupported data must remain visible and export must stop
rather than discard it.

**Verify**: E2E and round-trip suites pass across common, mixed and unsupported
fixtures.

### Step 4: Expand only from corpus failures

Prioritize missing components/attributes by frequency in the corpus. Add one
semantic implementation at a time across the canonical simulation contract,
with JS/Rust/WASM and import/export tests. Record remaining unsupported rows.

**Verify**: at least 90% of the agreed common-workflow corpus is exact or
equivalent; 100% is explicitly classified; no silent loss.

## Done criteria

- [x] >=30 provenance-recorded fixtures across the required categories (36 rows).
- [ ] Exact cross-engine evidence for every supported fixture. JS smoke exists; Rust/WASM agreement is not claimed.
- [x] Import-edit-export-import browser evidence for the supported native path, primitive classifications, and visible fail-closed mixed/unsupported projects. Package-level parse/export/reparse covers every exact matrix row.
- [x] Unsupported constructs are visible and fail closed at import/export.
- [x] Documentation says “measured supported subset,” not “full parity.”

## STOP conditions

- A fixture license/provenance is unclear.
- Reference output cannot be reproduced independently.
- A component would require silent semantic approximation.

## Maintenance notes

Every new component or Logisim mapping must add a matrix row and cross-engine
observable behavior. Track corpus coverage, not catalog item count.

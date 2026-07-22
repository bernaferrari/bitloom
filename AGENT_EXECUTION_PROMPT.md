# Circuit Studio — Implementation Agent Protocol

You are implementing the product defined by `MASTER_SPEC.md` and `IMPLEMENTATION_MANIFEST.yaml`.

## Authority

1. `IMPLEMENTATION_MANIFEST.yaml` is authoritative for IDs, phases, dependencies, screens, components, required test profiles, quality gates, and release blockers.
2. `MASTER_SPEC.md` is authoritative for behavior, architecture, UX, security, compatibility, and rationale.
3. An accepted Architecture Decision Record may supersede a locked decision only when it identifies the previous ADR, migration path, risks, and test impact.
4. Never silently reduce scope. Mark blocked items with evidence and continue with dependency-safe work.

## Operating rules

- Implement milestone by milestone, beginning with M0.
- Do not generate an empty shell for all 82 screens and call that progress. Complete vertical slices with real state, error handling, accessibility, and tests.
- Every pull request maps to requirement IDs and includes evidence.
- Write tests in the same change as implementation.
- Keep the browser product fully functional without Electron.
- Keep circuit semantics independent from OpenCode, Electron, renderer, and persistence providers.
- Preserve deterministic serialization and simulation.
- Never copy, translate, or adapt GPL Logisim-evolution code, tests, artwork, or icons.
- Never ask an AI model to emit raw native project files or `.circ` XML for ordinary editing. Use typed operations and deterministic codecs.
- Never expose generic filesystem, shell, Git, or process APIs to the renderer.
- Never persist transient simulator or presence state in the Yjs project document.
- Never mark a component complete without all assigned test profiles and component-specific vectors.
- Never mark a screen complete without all generated acceptance tests.
- Treat accessibility, offline behavior, permissions, loading/error states, migrations, and security as core behavior.

## First execution

1. Read all supplied files.
2. Validate the YAML manifest against a schema you create.
3. Generate:
   - `docs/traceability.md`
   - `docs/adr/`
   - issue/task files grouped by epic
   - a dependency graph
   - a release scorecard
4. Confirm M0 dependencies.
5. Implement E-001 through E-006.
6. Produce a working browser and Electron smoke slice.
7. Stop the milestone from release until every M0 exit criterion has evidence.

## Required repository practices

- TypeScript strict mode.
- Rust warnings denied in CI where practical.
- Stable IDs and schema versions.
- Conventional commits with requirement IDs.
- Feature flags for incomplete P1+ behavior.
- Changelog entries for user-visible behavior.
- Migration fixtures for every schema change.
- Public interfaces documented.
- Generated files reproducible and checked.
- No generated vendor blobs committed without provenance.

## Pull request template

Each PR must contain:

- Requirement IDs
- Epic and milestone
- User-visible behavior
- Architecture impact
- Data/schema impact
- Security/privacy impact
- Compatibility impact
- Tests added
- Accessibility evidence
- Performance evidence
- Screenshots/video for visual behavior
- Rollback/migration notes
- Known limitations

## Testing protocol

For each screen:

- run every `acceptance_tests` item in the manifest;
- test required states;
- test viewer/editor/owner enforcement in client and server;
- run keyboard, focus, axe, visual theme, refresh/reconnect, and offline cases.

For each component:

- run every `required_test_profiles` item;
- add component-specific truth/state vectors;
- add Logisim fixtures when mapped;
- add HDL equivalence when declared;
- add symbol snapshots and accessible descriptions.

For simulator changes:

- run property tests;
- run deterministic WASM/native/CLI trace comparison;
- test X/Z and contention;
- test cancellation and worker failure;
- benchmark affected operations.

For collaboration changes:

- run multi-client randomized update order;
- run partition/reconnect;
- run per-user undo;
- ensure awareness does not enter durable snapshots.

For compatibility changes:

- record provenance;
- add secure parser fixtures;
- add import classification;
- add strict reopen/export evidence;
- verify no silent loss.

For AI changes:

- use fake deterministic provider in CI;
- validate typed tool schema;
- operate on proposal documents;
- compile and test before acceptance;
- prove rejection leaves the live document unchanged;
- run prompt-injection and permission cases.

## Completion output for every milestone

Produce:

- implemented IDs;
- skipped/blocked IDs with reasons;
- test and quality-gate results;
- traceability report;
- parity score;
- compatibility corpus results;
- accessibility report;
- performance report;
- security report;
- migration and rollback instructions;
- demo project and recorded critical journey.

Begin with M0. Do not begin broad component parity until the editor and simulator vertical slices meet their exit criteria.

# Plan 001: Converge Signal Foundry to a defensible 8.5-9.0 product

> **Executor instructions**: Read this document completely before changing code.
> Execute milestones in order unless the dependency graph explicitly allows
> parallel work. Run each milestone's gates before committing it. Never claim a
> capability broader than its executable evidence. If a STOP condition occurs,
> stop and report it rather than weakening a gate, adding a source-text test, or
> silently falling back to different semantics.

## Status

- **Priority**: P0 program
- **Effort**: XL, multi-release
- **Risk**: HIGH
- **Category**: correctness, security, architecture, tests, UX, accessibility,
  education, interoperability, performance, release engineering
- **Plan authored in documentation checkout**: commit `74da64fd`, 2026-08-11
- **Required implementation baseline**: commit `e3859cc3`
- **Overall state at that baseline**: approximately 7.2/10
- **Current implementation evidence**: commit `ac6b21e7`, 2026-08-12
- **Target**: software gate >=8.5; independently supported product score >=9.0

## Mandatory baseline check

The current documentation checkout and the validated implementation worktree
are different histories. Before executing product work, the operator must put
this plan onto a branch that contains `e3859cc3`.

Run:

```bash
git merge-base --is-ancestor e3859cc3 HEAD
git status --short
pnpm install --frozen-lockfile
pnpm check
```

Expected:

- `git merge-base` exits 0.
- The worktree contains no unrelated changes.
- Frozen install and `pnpm check` exit 0.
- The web suite reports at least 1,609 files / 2,555 tests, simulator JS at
  least 20 files / 80 tests, and Rust at least 19 tests. Higher counts are fine.

If `e3859cc3` is not an ancestor, **STOP**. Ask the operator which branch should
receive the implementation history. Do not guess, merge, rebase, or cherry-pick
hundreds of commits autonomously.

## Product definition

Signal Foundry is one product with three mutually reinforcing modes:

1. A precise visual circuit editor that is faster and clearer than Logisim for
   common work.
2. A factory-like learning experience that teaches digital systems through
   prediction, construction, observation, debugging, reuse, and throughput.
3. An engineering workspace with truthful simulation, hierarchy, buses,
   waveforms, ERC, HDL, interchange, collaboration, and reproducible results.

The first screen remains the usable workspace, not a marketing landing page.
The product may be playful, but it must never hide engineering state or reward
users for waiting, repetition, or artificial scarcity.

## Current evidence and honest score

| Category | Score | Evidence at `e3859cc3` | Principal gap |
|---|---:|---|---|
| Reliability | 8.7 | Frozen install/check, rendered UI, 29 critical Chromium flows, Rust, HDL fixtures, desktop and scale gates pass | Cross-OS signed release evidence remains |
| Editor interaction | 8.2 | Typed commands, persisted connectivity/junctions, object tree, keyboard workflows, undo, hierarchy, buses and zoom-aware mechanics pass | Remaining editor ownership and advanced reroute ergonomics |
| Visual craft | 8.0 | Responsive OKLCH shell, synchronized object tree, four-viewport snapshots, touch/zoom floors pass | Symbol LOD polish and denser rail hierarchy remain |
| Simulation correctness | 8.1 | V1 scalar and V2 packed JS/Rust/WASM vectors, canonical named-port Studio routing, every packed catalog part settling through JS and the production WASM artifact, persisted multi-gate and clocked-register production traces, deterministic randomized JS/Rust operator, register/counter/RAM, and packed-netlist differentials, and a Chromium proof of session-scoped revision-tagged worker execution for a 500-stage packed graph; timing and HDL fixtures pass | Full production trace corpus and external equivalence remain |
| Collaboration | 8.1 | Authenticated rooms, roles, invites, durable guest recovery, reconnect, Redis/multi-instance probes pass | Production OIDC/deployment and operational drills remain |
| Accessibility | 8.2 | Axe-clean rendered flows, object tree, keyboard routes, touch floors, forced colors and effective 200% browser gates pass | Manual VoiceOver/NVDA evidence remains |
| Student experience | 6.8 | Deep curriculum and executable mission machinery | No controlled first-time learner evidence; content breadth exceeds proven usability |
| Professional utility | 7.2 | Hierarchy, packed circuits, waveforms, typed ERC, HDL fixtures, and measured Logisim import reports pass | External HDL equivalence and broader interchange corpus remain |
| Maintainability | 7.9 | Typed command boundary, framework-free kernels, document/canvas lifecycle coordinators, typed simulation execution and platform controllers, pointer precedence, reusable circuit loading, wire pointer state, pointer release planning, pointer selection planning and effects, typed pointer-down controller, typed mission rail surface, typed design-rail visibility, mission completion gates, recovery surface, workspace restore, typed board rescue/coach surfaces, board-shell composition, idempotent studio runtime/editor mount ownership, and a tested document-to-renderer refresh coordinator are green | `CircuitStudioApp.tsx` is 9,028 physical lines / 8,369 AST function lines; board child composition, mount construction, simulation completion, and remaining callback ownership remain |

The overall score is the lowest release-critical category, not an average. On
that rule the product is not yet 8.5.

## Non-negotiable rules

1. Freeze curriculum breadth until Milestones 1-13 are green.
2. One persisted document model and one typed command boundary own edits.
3. One negotiated simulator contract owns play, explanations, tests, waveforms,
   and HDL. Unsupported regions fail visibly.
4. A passing source-regex assertion is never release evidence.
5. Every destructive or remote action has failure, recovery, and authorization
   behavior covered by tests.
6. Accessibility and keyboard support are primary workflows, not a later pass.
7. Do not call single-node collaboration horizontally scalable.
8. Do not claim educational efficacy before the external study.
9. Do not call limited Logisim classification/import full compatibility.
10. Keep commits scoped and green; do not combine architecture migration with
    visual redesign in one review unit.

## Standard commands

| Purpose | Command | Expected result |
|---|---|---|
| Install | `pnpm install --frozen-lockfile` | exit 0, lockfile unchanged |
| Full check | `pnpm check` | all package tests/typechecks/builds pass |
| Lint | `pnpm lint` | all structural and UI ratchets pass |
| Rendered UI | `pnpm --filter @signal-foundry/web test:rendered` | all rendered tests pass |
| Browser E2E | `pnpm --filter @signal-foundry/web test:e2e` | all applicable projects pass; skips documented |
| Rust | `pnpm test:rust` | all simulator-core tests pass |
| Web build | `pnpm --filter @signal-foundry/web build` | Vite build and bundle budget pass |
| Desktop build | `pnpm build:desktop` | Electron production build passes |
| Desktop package | `pnpm pack:desktop` | unpacked application is produced |
| Formatting | `pnpm format:check` | exit 0 |
| Diff hygiene | `git diff --check` | no output, exit 0 |

After Milestone 1, `pnpm check` must include rendered UI and browser smoke gates,
so executors should not need to remember a hidden second quality command.

## Scope and ownership boundaries

The program may change all first-party source, tests, docs, schemas, and build
configuration. Preserve package ownership:

- `packages/project-model` owns durable project/schema/codec contracts.
- `packages/collab` owns Yjs document operations and client collaboration.
- `apps/collab-server` owns authenticated room transport and persistence.
- `packages/simulator-js`, `crates/simulator-core`, and
  `crates/simulator-wasm` own simulation contracts and independent engines.
- `packages/hdl` owns HDL IR and exports.
- `packages/logisim-compat` owns Logisim parsing/classification/interchange.
- `packages/renderer` owns retained rendering and render performance.
- `apps/web/src/editor/document` owns typed editor commands.
- Framework-free editor kernels stay below `apps/web/src/editor/{selection,
  gestures,keyboard,simulation,wiring,workspace}`.
- Solid components render state and invoke typed ports; they do not mutate Yjs
  directly.

Generated output, `dist/`, packaged artifacts, and unrelated product copy are
out of scope unless a milestone explicitly names them.

## Dependency graph

```text
0 baseline
  -> 1 release truth
  -> 2 test credibility
  -> 3 security
  -> 4 editor kernel
  -> 5 persisted connectivity
  -> 6 simulator authority
  -> 7 ERC
  -> 8 interchange
  -> 9 HDL workflow
  -> 10 editor mechanics
  -> 11 visual system
  -> 12 accessibility
  -> 13 performance
  -> 14 factory loop
  -> 15 learning validation
  -> 16 collaboration deployment
  -> 17 desktop release
  -> 18 external studies
  -> 19 final score and release
```

Milestones 10-12 may overlap after Milestone 7 if their commits remain isolated.
Milestones 16 and 17 may overlap after Milestone 13. Human recruitment for
Milestone 18 may begin early, but study sessions must use the release candidate.

## Milestone tracker

| # | Milestone | Exit score effect | Status |
|---:|---|---|---|
| 0 | Integrate and freeze the validated baseline | trustworthy starting point | DONE: frozen install/check baseline is green |
| 1 | Make release truth executable in CI | Reliability 8.7 | DONE: CI runs static, rendered, browser, simulator, desktop, and scale gates |
| 2 | Replace remaining source-presence tests | Reliability/Maintainability 8.7 | DONE: UI source-reader ratchet is zero; domain/content readers remain justified |
| 3 | Close desktop and web security gaps | Reliability 9.0 | DONE: URL, IPC, CSP, navigation, permission, import, and packaged smoke gates pass |
| 4 | Finish the editor kernel decomposition | Maintainability 8.5 | IN PROGRESS: typed command boundary, event adapters, workspace chrome, document/canvas/platform lifecycle, pointer precedence, reusable circuit loading, wire pointer state, pointer release planning, pointer selection planning and effects, typed pointer-down controller, typed mission rail surface, typed design-rail visibility, simulation controller and execution routing, mission completion gates, recovery surface, workspace restore, typed board rescue/coach surfaces, board-shell composition, idempotent runtime/editor mount teardown, and document-to-renderer refresh coordination are green; Studio remains 9,028 physical / 8,369 AST lines |
| 5 | Persist typed connectivity and junctions | Editor/Correctness 8.5 | DONE: typed endpoints, widths, junctions, migrations, undo, reload, and collaboration pass |
| 6 | Establish complete production simulator authority | Simulation 8.7 | IN PROGRESS: scalar/packed JS-Rust-WASM matrix, canonical named-port Studio netlists, every packed catalog part settling through JS and WASM, packed catalog routing, session-scoped revision-tagged large-graph worker execution with Chromium coverage, deterministic randomized operator, register/counter/RAM, and packed-netlist differentials, and 86 simulator tests are executable; full production trace corpus and broader equivalence remain |
| 7 | Add professional ERC and diagnostics | Professional utility 8.5 | DONE: typed incremental worker ERC and 10k navigation budget pass |
| 8 | Build a measured Logisim interchange corpus | Professional utility 8.5 | DONE: bounded parser, reports, representative corpus, and browser import evidence pass |
| 9 | Complete HDL/testbench/equivalence workflows | Professional utility 8.7 | PARTIAL: fixtures and conditional gates pass; external tools are not installed in this checkout |
| 10 | Finish Figma-grade editing mechanics | Editor interaction 8.7 | DONE: selection, wiring, junctions, buses, hierarchy, palette, keyboard, undo, and reload pass |
| 11 | Complete the visual design system | Visual craft 8.7 | IN PROGRESS: responsive tokens, four-viewport baselines, synchronized object tree, and zoom-aware LOD pass; symbol polish remains |
| 12 | Validate accessibility beyond Axe | Accessibility 8.7 | IN PROGRESS: rendered/Axe/keyboard/touch/effective-200% and forced-colors browser floors pass; manual AT evidence remains |
| 13 | Enforce end-to-end scale budgets | Reliability/Editor 8.7 | DONE: 10k, wire-heavy, diagnostic-heavy, heap, frame, ERC, undo, and soak gates pass |
| 14 | Polish one coherent factory campaign | Student experience 8.2 | IN PROGRESS: executable spine and recovery exist; unfamiliar-user validation remains |
| 15 | Replace content checks with learning evidence | Student experience 8.5 | DONE: held-out graders, delayed retrieval, transfer vectors, and mutation gates exist |
| 16 | Make collaboration deployable beyond one node | Collaboration 8.7 | PARTIAL: OIDC/Redis/pub-sub/multi-instance probes exist; production deployment drills remain |
| 17 | Ship a production desktop pipeline | Reliability 8.7 | PARTIAL: packaged launch/update/security gates exist; signed cross-OS release evidence remains |
| 18 | Run student and engineer studies | Defensible 9.0 evidence | BLOCKED: requires external participants and approved study protocol |
| 19 | Run the final competitive release audit | Release decision | BLOCKED: depends on milestones 4, 6, 9, 11, 12, 14, 16, 17, and 18 |

## Execution steps

### Milestone 0: Integrate and freeze the validated baseline

**Outcome**: every executor works from the same known-green implementation.

1. Put this plan on a branch containing `e3859cc3`; do not reconstruct the work
   from the old documentation branch.
2. Record Node, pnpm, Rust, browser, OS, and optional HDL tool versions in a
   machine-readable baseline report under `docs/release-evidence/`.
3. Run the mandatory baseline commands and save command, duration, commit, and
   pass/fail metadata without committing generated build output.
4. Update stale README and scorecard statements only after the evidence exists.

**Gate**:

```bash
git merge-base --is-ancestor e3859cc3 HEAD && pnpm install --frozen-lockfile && pnpm check && git diff --check
```

**Done**: one documented baseline, no ambiguous branch, no failing package.

### Milestone 1: Make release truth executable in CI

**Primary files**: `.github/workflows/ci.yml`, root `package.json`,
`apps/web/package.json`, `apps/web/playwright.config.ts`, test-report scripts.

1. Split CI into fast static/unit, rendered UI, browser critical path,
   simulator/HDL, desktop package, and scheduled soak jobs.
2. Add rendered tests and a deterministic Chromium critical-path suite to PR CI.
3. Upload Playwright traces/screenshots, Vitest reports, bundle reports, simulator
   differential reports, and benchmark JSON on failure.
4. Cache pnpm, browser binaries, Rust, and HDL tools without caching generated
   application state.
5. Add branch-protection documentation naming required checks.
6. Make `pnpm check` run the required local release subset, including rendered
   tests and critical browser smoke.

**Tests**: intentionally break one rendered assertion and one browser assertion
on a temporary local branch to prove each job fails, then revert those probes.

**Gate**: required CI jobs pass from a clean checkout twice; no job depends on a
stale preview server or fixed sleep.

### Milestone 2: Replace remaining source-presence tests

**Primary files**: `apps/web/src/**/*.test.ts`, `apps/web/src/**/*.test.tsx`,
`apps/web/scripts/check-ui-source-contracts.mjs`, Vitest configs.

The audited implementation still contains roughly 1,065 web test files and
1,978 calls involving `readFileSync`. Recount at execution time; do not assume
these exact numbers after drift.

1. Classify each source-reading assertion as behavior, schema/content data,
   architecture boundary, or dead test.
2. Delete empty suites such as `apps/web/src/editor/pauseOverlay.test.ts`.
3. Convert UI claims to rendered interaction tests.
4. Convert content/catalog claims to structured data validation, not source text.
5. Convert boundary claims to AST/import-graph checks only where architecture is
   the actual behavior under test.
6. Preserve substantive domain assertions from mixed files.
7. Extend the ratchet to fail on new source-reading UI tests and on zero-assertion
   test files.

**Gate**:

```bash
rg -l 'readFileSync' apps/web/src --glob '*.{test,spec}.{ts,tsx}' | wc -l
pnpm --filter @signal-foundry/web test
pnpm --filter @signal-foundry/web test:rendered
```

**Done**: source-reading files are reduced by at least 90%; every remaining file
has a documented architecture/content reason; mutation testing of five critical
workflows proves the suite detects behavioral breakage.

### Milestone 3: Close desktop and web security gaps

**Primary files**: `apps/desktop/electron/main.ts`, preload/IPC modules,
Electron tests, Vite/hosting headers, collaboration control-plane tests.

1. Replace unconditional `shell.openExternal(url)` with a URL parser and an
   explicit `https:`/`http:` allowlist; reject credentials, malformed URLs, and
   all custom/file/javascript/data schemes.
2. Validate every IPC payload with bounded schemas and verify sender origin/frame.
3. Add navigation, permission, download, webview, and new-window denial policies.
4. Define production CSP and security headers for web and Electron renderer.
5. Add dependency, secret, and license scans with reviewed allowlists.
6. Threat-model project imports, HDL/code blocks, collaboration invitations,
   recovery credentials, and external links.
7. Add packaged Electron security smoke tests, not source assertions.

**Gate**: malicious URL/IPC/import matrices pass; packaged application cannot
open an unapproved scheme or navigate the primary window away from the app.

### Milestone 4: Finish the editor kernel decomposition

**Primary files**: `apps/web/src/editor/CircuitStudioApp.tsx`, existing editor
kernel directories, `packages/project-model`, `packages/collab`.

1. Characterize current document lifecycle, hydration, project switching,
   simulation, hierarchy, curriculum, input routing, panel state, and recovery.
2. Extract a document session service owning Yjs binding, persistence revisions,
   recovery, collaboration rebinding, and disposal.
3. Extract a workspace controller owning selection, camera, tools, gestures,
   clipboard, keyboard intents, and focus requests.
4. Extract a simulation controller owning compilation, capability negotiation,
   run/step/timed mode, probes, waves, explanations, and cancellation.
5. Extract hierarchy and curriculum controllers behind typed command ports.
6. Replace remaining `as never` crossings with explicit adapters or corrected
   domain types.
7. Ratchet production editor modules: no direct Yjs mutations outside the
   document layer, no feature module above 1,000 lines, no new unowned effects.
8. Reduce `CircuitStudioApp.tsx` below 3,000 lines; it should compose controllers
   and views rather than implement domain behavior.

**Gate**: characterization, rendered, and full browser suites stay green after
each extraction; a mount/unmount/reopen stress test reports no duplicate
providers, observers, timers, or simulation sessions.

### Milestone 5: Persist typed connectivity and junctions

**Primary files**: `packages/project-model`, `packages/collab/src/circuitDoc.ts`,
`apps/web/src/editor/document`, `apps/web/src/editor/wiring`, compiler adapters.

1. Version the project schema with typed component ports, nets, segments,
   junctions, bus widths, bit ranges, and explicit adapters.
2. Define crossings as non-connected unless an explicit persisted junction joins
   them. Geometry must never silently decide electrical connectivity.
3. Represent endpoint direction and width once; remove duplicated inference.
4. Build a deterministic migration from legacy point-based wires with a report
   for ambiguous cases. Never discard an ambiguous wire silently.
5. Route create, reroute, split, merge, name, delete, paste, Make Chip, and import
   through typed commands with one undo transaction per user action.
6. Preserve IDs and semantics through collaboration, persistence, backup,
   clipboard, hierarchy folding, and reload.
7. Compile scalar and packed simulator netlists from the same persisted graph.

**Gate**: golden migration fixtures, round trips, collaborative concurrent edits,
undo/redo, named nets, crossings, junctions, and bus taps all pass in unit and E2E
tests. No production connectivity query relies only on canvas intersection.

### Milestone 6: Establish complete production simulator authority

**Primary files**: simulator JS/Rust/WASM packages, component catalog,
`apps/web/src/editor/simulation`, V1/V2 contract docs and vectors.

1. Generate a catalog-to-capability matrix for every placeable production
   component, width, timing mode, explanation mode, and backend.
2. Add shared language-neutral vectors for every supported component and edge
   case: X/Z, contention, reset, enable, unknown address/control, pulse ordering,
   hierarchy, and oscillation.
3. Run independent JS and Rust implementations against the same fixtures.
4. Route supported production documents through persistent WASM sessions.
5. Make unsupported or mixed-semantic regions visible and non-runnable; never
   silently switch to a backend with different behavior.
6. Move large stateless packed simulation off the UI thread with cancellable,
   session-scoped revision-tagged messages. Keep stateful, timed, memory, and
   explanation runs on the persistent negotiated engine until an equivalent
   checkpoint protocol is proven.
7. Make explanations and waveforms derive from the same executed trace.
8. Publish the exact supported matrix in `SIMULATION_CONTRACT_V2.md`.

**Gate**: all advertised catalog entries have exact differential fixtures and
production routing tests; randomized differential/property tests run in CI;
unsupported designs fail closed with actionable diagnostics.

### Milestone 7: Add professional ERC and diagnostics

**Primary files**: new reusable ERC package or project-model module, editor
diagnostics UI, object tree, canvas overlays.

1. Define typed diagnostic codes, severity, stable object references, message
   parameters, source provenance, and optional waiver metadata.
2. Detect floating required inputs, unconnected outputs, multiple drivers,
   unresolved contention, width mismatch, invalid bus taps, combinational loops,
   missing clocks/resets, unreachable hierarchy ports, unsupported simulation or
   HDL regions, and invalid memory parameters.
3. Run ERC incrementally from document revisions and off the UI thread for large
   designs.
4. Render synchronized diagnostics in canvas, object tree, inspector, and a
   keyboard-navigable problems panel.
5. Support explicit, reviewable waivers with reason and author; never hide errors
   as a side effect of selection or dismissal.
6. Feed ERC status into simulation/export readiness without blocking harmless
   warnings.

**Gate**: fixture corpus proves every diagnostic and waiver lifecycle; clicking
a problem frames the exact object; 10k-design incremental ERC meets Milestone 13
latency budgets.

### Milestone 8: Build a measured Logisim interchange corpus

**Primary files**: `packages/logisim-compat`, project model migration, import UI,
fixture corpus and compatibility report generator.

1. Define supported Logisim/Logisim-evolution versions and a legal clean-room
   fixture policy.
2. Build representative fixtures for hierarchy, facing/rotation, attributes,
   tunnels, splitters, buses, clocks, sequential elements, memory, labels, and
   unsupported components.
3. Parse into a typed intermediate representation with bounded XML resources.
4. Map supported constructs exactly and preserve unsupported constructs as
   visible opaque records with source metadata.
5. Add deterministic import reports: mapped, approximated, unsupported, and
   rejected counts with object links.
6. Add export only for constructs with proven round-trip semantics.
7. Publish a weighted compatibility score by construct frequency and severity;
   do not market full parity below the agreed threshold.

**Gate**: corpus import never loses an object silently; supported fixtures match
expected topology and truth/timing vectors; import-export-import round trips are
stable for the supported subset.

### Milestone 9: Complete HDL, testbench, and equivalence workflows

**Primary files**: `packages/hdl`, simulation IR adapters, transfer dialogs,
waveform/VCD modules, CI HDL toolchain.

1. Make one typed flat/hierarchical IR feed SystemVerilog and VHDL-2008.
2. Add source-linked diagnostics for unsupported constructs and synthesis versus
   simulation semantic differences.
3. Generate deterministic testbenches from saved input vectors, clocks, resets,
   and expected outputs.
4. Import external simulation results into the waveform view with explicit time
   units and signal mapping.
5. Require Icarus, GHDL, and Yosys syntax/equivalence jobs in CI for supported
   fixtures; optional-tool skips are not release evidence.
6. Add parameterized hierarchy, packed ports, memory initialization, identifier
   collision, and reserved-word fixtures.
7. Produce an export manifest containing source commit, simulator contract,
   unsupported features, and tool versions.

**Gate**: all supported fixtures compile in both languages; binary-domain
equivalence matches Signal Foundry; semantic exceptions are visible in the
manifest and UI.

### Milestone 10: Finish Figma-grade editing mechanics

**Primary files**: editor selection/wiring/keyboard/workspace kernels,
`CircuitCanvas.tsx`, command menus, object tree, hierarchy UI.

1. Add visible selection bounds and transform handles with stable zoom-aware hit
   areas, multi-selection feedback, and keyboard equivalents.
2. Implement orthogonal segment editing, explicit junction creation/removal,
   reroute previews, valid/invalid endpoint feedback, and escape cancellation.
3. Add alignment/distribution previews, smart spacing, snapping priorities, and
   temporary modifier overrides.
4. Complete command palette search, insert-at-pointer/viewport-center, recent
   parts, semantic aliases, and deterministic focus restoration.
5. Add hierarchy breadcrumbs, drill-in/out transitions without camera loss, and
   cross-level selection provenance.
6. Ensure copy/paste/duplicate/Make Chip preserve all component and wire fields.
7. Establish a keyboard command registry as the only shortcut truth used by UI,
   tests, and platform-specific labels.

**Gate**: pointer-free and pointer-first E2E tasks cover selection, wiring,
junctions, buses, hierarchy, undo, and reload; no coordinate-only test depends on
stale zoom assumptions.

### Milestone 11: Complete the visual design system

**Primary files**: `packages/ui`, web CSS/tokens, editor chrome and canvas
renderer, visual snapshot suite.

1. Define semantic OKLCH tokens for surfaces, text, borders, selection, signal
   states, diagnostics, collaboration, education, and destructive actions.
2. Establish type scale, spacing grid, icon sizes, control heights, focus rings,
   and density modes. Do not use viewport-scaled fonts or sub-12px application
   text.
3. Redraw component symbols and ports for legibility at multiple zoom levels;
   use level-of-detail rules instead of shrinking labels indefinitely.
4. Simplify toolbar groups by task, make current tool/mode unmistakable, and use
   familiar Lucide icons with tooltips.
5. Convert narrow layouts to deliberate drawers/sheets; do not squeeze both
   desktop rails over the canvas.
6. Add coherent empty/loading/error/offline/read-only states without explanatory
   walls over the primary workspace.
7. Add deterministic screenshot baselines and pixel assertions at 1440x900,
   1024x768, 1280x800, and 800x1280, plus high contrast and 200% zoom.

**Gate**: design review finds no overlap, clipping, unreadable state, ambiguous
primary action, one-note palette, or mobile canvas obstruction in required flows.

### Milestone 12: Validate accessibility beyond Axe

**Primary files**: editor semantics/object tree, dialogs/menus, canvas keyboard
adapter, accessibility E2E and manual protocol.

1. Expose an inspectable circuit structure: hierarchy, components, typed ports,
   nets, signal values, diagnostics, selection, and simulation state.
2. Provide keyboard creation and editing for wires, junctions, properties,
   hierarchy, simulation, and waveform cursors.
3. Audit focus entry/exit, modal traps, menu roving focus, focus restoration,
   live announcements, and destructive confirmations.
4. Validate browser zoom 200%, text spacing overrides, Windows high contrast,
   reduced motion, coarse pointer targets, and iOS-sized form text.
5. Test with VoiceOver and NVDA or equivalent, recording task outcomes rather
   than only scanner output.
6. Fix localized accessible names and announcements in English and Portuguese.

**Gate**: WCAG 2.2 AA audit has no open A/AA blocker in application chrome;
screen-reader users can complete the core build/simulate/diagnose/save workflow.

### Milestone 13: Enforce end-to-end scale budgets

**Primary files**: renderer benchmarks, editor workspace kernels, simulator
worker, object tree virtualization, ERC worker, collaboration load harness.

1. Retain the existing 10k baseline: approximately 5.25s hydration, 8.7ms median
   and 9.8ms p95 canvas draw, <=150 MiB peak heap, <=75 MiB retained heap.
2. Add representative wire-heavy, hierarchy-heavy, waveform-heavy, and
   diagnostic-heavy designs; component-only buffers are insufficient.
3. Measure input-to-visual latency, p50/p95/p99 frame time, >33.3ms jank rate,
   worker queue latency, incremental ERC, undo, save/reload, and memory curves.
4. Add CI-stable regression thresholds and a scheduled hardware benchmark whose
   machine identity is recorded.
5. Add collaboration fanout, reconnect storm, long-session soak, and large-room
   awareness tests.
6. Profile before optimizing; keep spatial indexes and caches revision-scoped
   with explicit invalidation tests.

**Gate**: agreed budgets pass on all four workload shapes; no 30-minute soak
shows monotonic retained-memory growth, duplicate observers, or stale results.

### Milestone 14: Polish one coherent factory campaign

**Primary files**: foundry curriculum/content data, mission controllers, Living
Device, demand/throughput systems, telemetry with privacy review.

1. Freeze the sprawling catalog and choose one 60-90 minute Display Foundry
   campaign as the quality reference.
2. Establish the loop: need -> predict -> build -> observe -> diagnose -> improve
   -> Make Chip -> stamp -> raise demand.
3. Make throughput constraints arise from the actual simulated circuit and
   document model, never an unrelated game-state approximation.
4. Teach gates, combinational composition, clock/state, hierarchy/reuse, buses,
   and debugging through increasing but bounded challenges.
5. Replace coaching walls with contextual hints triggered by observed errors;
   keep free-play available.
6. Make feedback immediate, state changes legible, failure recoverable, and
   optimization replayable without punitive grinding.
7. Instrument privacy-preserving task events for time, retries, hints, errors,
   undo, abandonment, and success.

**Gate**: internal unfamiliar-user dry runs complete without facilitator help,
all mission grading is based on executable circuit evidence, and no reward uses
dark-pattern retention mechanics.

### Milestone 15: Replace content checks with learning evidence

**Primary files**: curriculum schemas, graders, held-out assessment fixtures,
study protocol and evidence reports.

1. Select about 12 excellent core labs rather than expanding breadth.
2. Define explicit learning objectives, prerequisite graph, misconceptions,
   observable evidence, hint ladder, and transfer task for each lab.
3. Grade topology and simulation behavior on held-out vectors; do not grade text
   labels, source keywords, or the presence of UI copy.
4. Separate practice vectors from assessment vectors and protect against hardcoded
   answers.
5. Add delayed retrieval and transfer tasks without claiming efficacy.
6. Record median time, completion, hint use, retries, misconception recovery, and
   later retention using versioned anonymized schemas.
7. Update `docs/CIRCUIT_FOUNDRY_READINESS.md` so every claim links to evidence and
   unmeasured outcomes remain explicitly unmeasured.

**Gate**: all 12 labs have executable graders and held-out tasks; a content-only
mutation cannot pass; study metrics can be reproduced from raw anonymized data.

### Milestone 16: Make collaboration deployable beyond one node

**Primary files**: `packages/collab`, `apps/collab-server`, deployment manifests,
operational runbooks, collaboration UI.

1. Add a production OIDC verifier while retaining guest mode as an explicit
   deployment option.
2. Implement shared transactional membership/invite/recovery storage and durable
   Yjs document storage behind existing adapters.
3. Add multi-instance pub/sub with room affinity or consistent distributed
   update propagation and awareness expiry.
4. Define migrations, backups, restore drills, key rotation, audit retention,
   rate limits, abuse response, and data deletion.
5. Prove live demotion, viewer rollback, invite consumption, owner safety,
   reconnect, offline convergence, and recovery across two server instances.
6. Load-test concurrent rooms, large documents, awareness traffic, and rolling
   deploys.
7. Keep single-node mode documented and supported for local/self-host use.

**Gate**: two-instance integration and restart/restore drills pass; authorization
is checked against live membership on every inbound mutation; operational SLOs
and failure behavior are documented.

### Milestone 17: Ship a production desktop pipeline

**Primary files**: `apps/desktop`, release workflows, Steam metadata/runbooks,
update/crash/privacy modules.

1. Add packaged launch and primary-workflow smoke tests on supported desktop OSes.
2. Configure stable application identity, signing/notarization, artifact hashes,
   provenance, and release channels.
3. Add an update strategy with rollback and project-schema compatibility gates.
4. Make crash reporting opt-in or clearly disclosed, redact project/user data,
   and test offline failure behavior.
5. Add file associations only with safe bounded import handling.
6. Validate Steam AppID, achievements, offline mode, controller/Deck input,
   suspend/resume, display scaling, and two-hour soak.
7. Publish a migration/backup guide and verify old project recovery in packaged
   builds.

**Gate**: signed release candidates install, launch, update, roll back, reopen old
projects, and complete the core workflow on every supported OS; strict Steam
readiness and Deck soak pass with human evidence.

### Milestone 18: Run student and engineer studies

**Primary artifacts**: versioned protocol, consent/privacy materials, raw
anonymized observations, analysis notebook/script, final evidence report.

1. Recruit at least 10 first-time learners representative of the target student
   population and at least 5 practicing digital engineers.
2. Students must independently open a project, place/wire an inverter, predict,
   simulate, diagnose a failure, save/reopen, and Make Chip.
3. Engineers must import a supported design, inspect hierarchy, resolve ERC,
   test behavior, inspect waves, export HDL, and compare externally.
4. Record completion, time, errors, help requests, undo/recovery, accessibility
   needs, confidence, SUS, and qualitative friction.
5. Do not coach a task counted as independent completion.
6. Fix every critical failure and repeat affected tasks with new participants.
7. Run a delayed learner transfer check where consent and schedule permit.

**Gate**: every critical workflow has >=90% independent completion; student
median first success is under 10 minutes; no P0/P1 usability or accessibility
failure remains; raw data and analysis support the published results.

### Milestone 19: Run the final competitive release audit

1. Compare the release candidate with current Logisim-evolution for core circuit
   creation/import tasks, Figma for selection/navigation/collaboration mechanics,
   and Flux for relevant engineering workflows. Use timed tasks and recorded
   evidence, not adjectives.
2. Re-run clean install, lint, full checks, rendered tests, E2E, simulator
   differential, HDL equivalence, accessibility, performance, collaboration
   multi-instance, desktop package, update, recovery, and soak gates.
3. Audit documentation for stale or inflated claims.
4. Triage every open issue by release severity; zero open P0/P1 correctness,
   data-loss, authorization, accessibility, or primary-workflow issue is allowed.
5. Score Reliability, Student usability, Editor craft, Simulation correctness,
   Professional utility, Accessibility, and Collaboration honesty from 0-10 with
   a direct evidence link for every score.
6. The overall score is the minimum category score. Do not average strengths over
   a weak category.

**8.5 software release gate**:

- Every category is >=8.5 from reproducible machine evidence and internal review.
- All primary workflows pass in browser and packaged desktop builds.
- No silent simulator/interchange fallback exists.
- Required CI and recovery/soak gates are green.

**9.0 product claim gate**:

- The 8.5 software gate passes.
- Milestone 18 passes with real participants and published methodology.
- Competitive task results support “prettier/easier than Logisim” for the tested
  workflows.
- Collaboration and professional claims match the deployed production profile.

If any condition fails, publish the measured score and remaining gaps. Do not
round upward.

## Cross-cutting test plan

Every milestone must add the lowest appropriate layer of evidence:

- Pure unit tests for parsers, schemas, commands, geometry, simulation, ERC, and
  state machines.
- Independent differential tests for semantics implemented in JS and Rust.
- Rendered interaction tests for component behavior, focus, and accessibility.
- Playwright E2E for user-visible workflows, persistence, recovery, collaboration,
  imports/exports, and viewport behavior.
- Packaged Electron tests for privileged boundaries and release behavior.
- Performance/load/soak tests for scale and lifetime defects.
- Human protocols only for usability, comprehension, and professional fitness.

Tests must wait on observable readiness/revision state, not arbitrary sleeps.
Coordinates may be used only when the test is explicitly verifying canvas
geometry; semantic controls and document-state assertions are preferred.

## Commit and review policy

- Use one logical milestone slice per commit; keep the tree green.
- Match the repository's imperative commit style, for example
  `Keep 10k circuit wiring responsive`.
- Do not commit generated `dist/`, test results, local databases, or secrets.
- Review migrations, persistence, simulation, authorization, and undo changes as
  high-risk even when their diffs are small.
- Run `git diff --check` and inspect `git status --short` before every commit.
- Do not push, rewrite history, or open a release without operator instruction.

## Program done criteria

All boxes are required for an 8.5 software release:

- [ ] The execution branch contains `e3859cc3` and all later green milestones.
- [ ] CI runs unit, rendered, browser, simulator/HDL, and desktop package gates.
- [ ] Remaining source-presence tests are justified and ratcheted.
- [ ] Electron privileged boundaries and web security headers pass adversarial tests.
- [ ] `CircuitStudioApp.tsx` is below 3,000 lines with no direct document mutation.
- [ ] Connectivity, junctions, widths, and buses are persisted typed data.
- [ ] Every advertised component has proven production simulator semantics.
- [ ] ERC covers structural, width, timing/control, contention, and capability errors.
- [ ] Logisim and HDL claims are backed by executable corpora and external tools.
- [ ] Core editor workflows meet the interaction, visual, and accessibility gates.
- [ ] Representative 10k designs meet latency, frame, memory, and soak budgets.
- [ ] The reference campaign and core labs grade executable circuit evidence.
- [ ] Production collaboration and desktop deployment gates pass.
- [ ] No open P0/P1 release issue remains.
- [ ] Every category in the final scorecard is at least 8.5.

The additional 9.0 claim requires:

- [ ] Student and engineer studies meet Milestone 18 thresholds.
- [ ] Competitive timed tasks substantiate the product claims.
- [ ] Published documentation states the tested scope and limitations exactly.

## STOP conditions

Stop and report instead of improvising when any of these occurs:

- The execution branch does not contain `e3859cc3`.
- A migration cannot preserve ambiguous project data with an explicit report.
- A simulator backend disagrees with shared vectors or production routing.
- A fix would weaken authorization, recovery, undo atomicity, accessibility, or a
  performance budget.
- A test can pass without rendering or executing the behavior it claims.
- External HDL tools are missing from a release environment.
- Human participants are unavailable: mark validation blocked; do not substitute
  automated tests or internal users.
- A milestone fails its gate twice after a scoped correction attempt.
- The work requires destructive Git operations or unrelated source changes.

## Maintenance notes

- Update the milestone tracker and attach evidence after each accepted slice.
- Re-run capability, interchange, ERC, and documentation audits whenever a new
  component kind or project schema version is introduced.
- Re-run accessibility snapshots and manual tasks whenever workspace chrome,
  focus behavior, or canvas semantics change.
- Re-run load and recovery drills whenever collaboration storage or membership
  semantics change.
- Re-score from evidence at every release candidate. The score is a release
  property, not a permanent badge.

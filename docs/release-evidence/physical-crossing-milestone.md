# One connection, three views — physical crossing milestone

This milestone makes crossings understandable and preserves their meaning through editing, simulation, reuse, inspection, and project exchange. It advances the [logic-to-PCB progression](../product/logic-to-pcb.md). Automated evidence establishes these particular workflows; it does not establish professional PCB parity or preference among engineers, students, or game players.

## Delivered behavior

| User intent                        | Result                                                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep crossing wires independent    | An insulated crossing has a visible gap and no electrical junction.                                                                                                                                                                   |
| Join two compatible crossing wires | Join crossing creates a saved junction with reciprocal wire references; the running simulation updates immediately. Keep separate removes a safe two-branch junction.                                                                 |
| Reuse the circuit as a chip        | The child retains saved endpoints, free-ended branches, junction identities, bus metadata, and organizational floors. A junction reaching beyond the selected region receives actionable guidance before editing.                     |
| Save and place a blueprint         | Saving prepares the next canvas click. Each placed copy retains the graph, remaps component/wire/junction/group identities, and adds missing floor definitions in the same undo step. Existing destination floors stay authoritative. |
| See how physical copper crosses    | A 40 × 28 × 1.6 mm crossing lab has independent top-layer nets and a bottom-layer underpass connected by two real plated vias.                                                                                                        |
| Route deliberately                 | Manual orthogonal previews support corners and explicit layer transitions. A bounded two-pin route suggestion is inspected before Apply. Cancellation preserves saved copper; a completed route is one undo step.                     |
| Inspect rather than guess          | Connection details exposes physical pads, copper islands, centerline lengths by layer, and via drill, pad diameter, and physical span. Inspect layers opens an exploded orthographic view without editing.                            |
| Change projection                  | Flat 2D, orthographic 2.5D, and perspective 3D derive from the same saved board. Exploding layers changes display spacing only. Each mode retains its camera.                                                                         |
| Navigate safely                    | Pan, orbit, zoom, pinch, modified clicks, lost capture, and pointer cancellation cannot accidentally place copper. Dense pad targets resolve to the nearest projected pad rather than SVG paint order.                                |
| Save and export                    | Local edits persist before publication. Stale revisions, permission failures, and storage errors preserve the prior saved board. JSON/Git exports retain boards, complete circuit sheets, saved junctions, and floors.                |

Choosing or entering a circuit saves the active sheet from the latest project. Reload reopens that sheet while preserving boards and sibling circuits. Unknown navigation IDs cannot mount an empty circuit.

The board workspace uses a full drawing area, restrained theme-aware chrome, physical layer color keys, visible focus, native keyboard controls, and touch targets. It stays separate from the digital circuit's organizational floors. Hidden views stop rendering. Route and document state live behind intent actions rather than presentation setters.

Hierarchy controls use plain instructions for entering a chip, returning to its parent, and placing copies. The clock remains reachable while browsing tools, so exploring the interface does not interrupt an experiment.

## Failures reproduced and repaired

- Joining or undoing a crossing could leave the observed signal stale, or use a document binding captured before hydration. The action resolves the live binding and refreshes simulation after history changes.
- Make chip serialized geometry rather than the selected connection graph. A free-ended branch disappeared; a joined scalar crossing became X and a joined eight-bit crossing became Z. The child now preserves and remaps the saved graph through its immediate cache and durable reload.
- Saved blueprints also discarded endpoints, junctions, and free-ended branches, and their save action had no reachable placement step. Capture now preserves the graph, resolves unique legacy terminal pins, and immediately arms placement. Ambiguous terminal identities and junctions reaching unselected branches receive guidance before saving. Previously stored geometry-only blueprints remain readable.
- Blueprint storage failures previously appeared as incomplete connections. They now explain storage recovery without replacing the existing saved list or armed pattern. Saved and added statuses describe the actual outcome in English and Portuguese.
- Initial physical 2D was tilted; initial 3D used a cached orthographic camera. Mode initialization now matches the label, and depth changes perspective scale.
- Overlapping touch-sized targets selected the last SVG pad. Press arbitration uses shared projection and nearest-center selection, including a stable tie rule.
- Native Enter and Space could be intercepted by route shortcuts while focus was on a button or disclosure. Surface shortcuts now preserve native control activation.
- Layer toggling could create phantom vias, and incomplete or same-pin drafts could commit. Route validation and transition normalization reject those cases.
- A board save or an asynchronous Make chip operation could overwrite newer project data. Persistence and folding overlay the intended change onto the current matching project.
- Git export could omit other circuit bodies or strip saved junctions and floors. Export takes the live document and retains all complete project bodies.
- Normal Studio navigation kept its selected sheet only in memory, unlike Play. Valid navigation now persists the active sheet without replacing newer board or circuit data.

## Verification

Model and rendered evidence already recorded for this milestone:

- Simulator: 113 checks across 24 files, including scalar and packed topology. `.local/physical-milestone-simulator-serial.log`.
- Renderer: 103 checks across 12 files, including insulated crossings, explicit junctions, and bounded crossing work on dense layouts. `.local/physical-milestone-renderer-verified.log`.
- Project model: 39 checks across four files for physical board validation, connectivity, geometry, and exchange. `.local/physical-milestone-project-model-verified.log`.
- Board routing/session/persistence, drawing, gestures, and explanation: 60 checks across eight files. `.local/physical-milestone-model-verified.log`.
- Circuit crossing/history/scene regressions: 46 checks across three files. `.local/physical-milestone-crossing-regression-verified.log`.
- Rendered board, viewport, explanation, projection integration, crossing controls, and circuit navigation: 21 checks across six files. `.local/physical-milestone-rendered-final-verified.log`.
- Chip topology, folding, and library reload: 47 checks across nine files, including scalar child hierarchy and eight-bit child graph preservation. `.local/fold-topology-final.log`.
- Blueprint topology and shared placement/history regressions: 79 checks across 14 files, including scalar and packed joined/separate crossings, independent coincident copies, capture/reload, missing-floor undo, legacy compatibility, ambiguous/shared-boundary rejection, storage failure, and stamp precedence. `.local/blueprint-topology-regressions.log`.
- Circuit navigation: five model checks plus two rendered checks establish persisted active-sheet navigation, unknown-ID rejection, preservation of newer sibling/board data, and inspection after storage failure. `.local/project-circuit-navigation-tests.log` and `.local/project-circuit-navigation-rendered.log`.
- Hierarchy copy: 34 model checks plus eight rendered checks across four files establish understandable EN/PT hierarchy and placement instructions while preserving legacy catalog contracts. `.local/chip-hierarchy-copy-tests.log` and `.local/chip-hierarchy-copy-rendered.log`.
- Blueprint outcome copy and actions: 23 focused checks establish saved/added instructions with matching Portuguese wording. `.local/blueprint-workflow-copy-tests.log`.

These suites overlap. Their counts are reported per run and are not combined into an inflated total.

Production gates on the final frozen source:

- `pnpm build` passes. Initial JavaScript is 167 KiB gzip, the core editor is 241 KiB against its unchanged 300 KiB limit, and all CSS totals 45,212 gzip bytes against its unchanged 45,500-byte limit. `.local/physical-milestone-build-final-verified.log`.
- `pnpm lint` passes, including Oxlint, source contracts, maintainability and bundle budgets, import checks, and workspace typechecks. The dependency check reports no critical/high/moderate/low production advisories. `.local/physical-milestone-lint-final-verified.log`.
- Eight existing desktop browser workflows pass: keyboard inverter and sequential chip, packed-bus editing/history/reload, first light, first hour, and visual/sound/programmable ownership. The full counter cycle and reload/fold checks remain enabled. `.local/physical-milestone-existing-workflows-verified.log`.
- Six native browser workflows pass across 1440 × 900, 1024 × 768, and 800 × 1280 touch layouts. The circuit path proves join/separate/history, all projections, reload, Make chip child reuse, active-sheet reload, Save blueprint → next-click placement, independent input stimulation, one undo, and durable saved pattern data. The physical path proves checked manual vias, route suggestions, cancellation, undo/redo, 3D orbit/zoom, inspection, and board persistence. `.local/physical-milestone-native-verified.log`.
- Automated accessibility checks report zero violations in the physical workspace's dark and light themes at each of those three sizes. These checks complement the native keyboard and target-size assertions; they are not a substitute for assistive-technology user testing.
- `git diff --check` passes. No performance budgets or existing packed-bus screenshot baselines were relaxed.

The first-light tools assertion now checks the intended persistent clock remains visible and usable while tools are open, rather than requiring it to disappear. Existing packed-bus visual baselines remain unchanged.

## Captured interface evidence

![Flat physical board and copper-layer controls](images/physical-board-flat.png)

![Exploded orthographic underpass with selected connection measurements](images/physical-board-orthographic.png)

![Light-theme portrait board workspace](images/physical-board-light-portrait.png)

![Saved intentional junction driving both outputs](images/intentional-joined-crossing.png)

## Practical boundaries

At this milestone, the physical workspace edited the first saved board and routed among existing pads. Subsequent [placement and reusable-pattern work](./electronics-editor-placement.md) adds selection, movement and rotation of existing physical devices, plus a searchable saved-pattern library. A verified footprint catalog, new physical device insertion, footprint editing, logical-to-package mapping UI, copper pours, a general shove/global autorouter, mixed-signal solving, remote PCB collaboration and fabrication exports remain capability gaps. Physical checks cover connectivity and planar copper constraints; they are not complete manufacturing DRC. The SVG spatial view uses depth-sorted drawing rather than a full assembly CAD occlusion renderer. Approximate device envelopes and missing package dimensions are identified in the interface.

The next capability work is verified device realization, followed by broader rules and reproducible fabrication output. The digital editor also retains the scalar-to-packed interoperability and general Logisim exchange gaps listed in the [first-principles plan](../product/design-from-first-principles.md) and [Logisim capability review](./logisim-capability-review.md).

Blueprint saving gives an immediate placement workflow. The subsequent [saved-pattern library](./electronics-editor-placement.md) makes previously saved blueprints searchable and placeable after reload.

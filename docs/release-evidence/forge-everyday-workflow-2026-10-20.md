# Everyday circuit building — 2026-10-20

This pass addresses the user's continued feedback that the editor feels unpleasant and unintuitive. The scope is the path from returning to a circuit through adding, placing, selecting and operating parts. Existing circuit data, simulator rules and prior uncommitted refinements are preserved.

| Before | After | Why |
| --- | --- | --- |
| Saved work appeared below a full-height launch screen and all examples | Home offers Resume for an actual recoverable draft and puts recent circuits before examples | Returning to work takes one clear action |
| Learning, blank work and resuming a lesson were conflated | Resume circuit, New circuit and Learn/Continue learning are explicit | Make the destination predictable |
| The blank canvas taught a double-click or shortcut before offering a part | Add part opens the existing picker directly; a named AND circuit is secondary | Give beginners a visible first action without changing the expert workflow |
| An empty Inspector displayed zero statistics and Save as chip | A truly blank circuit has no empty Inspector column; circuit statistics use a native disclosure later | Keep attention on building before metrics |
| Select, Pan, Wire and Add were unexplained icons; history depended on shortcuts | Construction tools have visible labels where space permits, Add remains labeled, Undo/Redo are reachable | Make essential actions and recovery discoverable |
| Project utilities crowded the permanent header; a blank circuit showed disabled Pause/Step | Export, Share, sound, language and clock settings share Project options; no-clock circuits show Live | Explain immediate feedback and reveal clock controls when they apply |
| A held part could leave no visible placement state or recovery | A named placement strip exposes instructions, Rotate and Cancel in 2D, 2.5D and 3D | Keep the current mode and escape route visible |
| Compact panels squeezed Parts and Inspector around the circuit | One tabbed overlay shows Parts or Inspect while keeping the full canvas width | Preserve usable workspace and drafts |
| Compact Parts covered placement controls after a selection | Picking a new held part closes the compact pane; reopening it remains possible | Expose the canvas and placement controls at the moment they are needed |
| Escape could close a panel while leaving a held part active | Escape cancels the held part first; a second Escape closes the panel and restores focus | Prevent a later accidental placement |
| The compact empty-state grid left an invisible 260px column; panes and menus could overlap controls | Matching responsive specificity removes the column; panes clear the toolbar and Project options open above them | Keep controls physically reachable rather than bypassing blocked clicks |
| Shift selection could change live inputs; 3D numeric decrement required an invisible modifier | Selection modifiers preserve inputs; matching explicit number controls work in every logical view and rotation | Let people arrange and inspect a circuit safely |

## Evidence

- [Returning Home](images/forge-home-workspace-returning-1440x900.png), [fresh Home](images/forge-home-workspace-fresh-1440x900.png).
- [Blank workbench](images/forge-welcoming-workbench-1440x900.png), [touch workbench](images/forge-welcoming-workbench-800x1280-touch.png).
- [Single compact panel](images/forge-single-workbench-panel-800x1280-touch.png).
- [Visible placement controls](images/forge-editor-explicit-placement-800x1280-touch.png), [Project options](images/forge-editor-project-options-1440x900.png).
- [3D numeric controls](images/forge-input-controls-3d-number-1440x900.png), [rotated touch controls](images/forge-input-controls-3d-rotated-800x1280-touch.png).

Home checks exercise real storage, draft creation, resume, deletion/fallback, legacy repair and independent learning. All six locales fit at 390px. Construction journeys use actual keyboard activation and touch taps, picker placement, rotation, Cancel, export and atomic Undo/Redo. Panel tests preserve search drafts, camera state and experiment recovery, including the priority of Escape. The width/value journey still verifies every known or unknown bit and unchanged circuit export.

The input parity proof checks exact engine inputs, version, ticks, waves and history during modified selection, then operates plain switches, momentary buttons, number bodies and explicit steppers across 2D, 2.5D, 3D and rotated instances. Board preview's numeric DIP body selects without an invisible counter action; exact editing remains in Inspector/navigator. See [the input interaction report](forge-input-selection-2026-10-20.md).

Native browser tests are under `apps/forge/e2e/`: `home-workspace.spec.ts`, `workbench-entry.spec.ts`, `editor-chrome-refinement.spec.ts`, `catalog-reading-refinement.spec.ts`, `part-catalog.spec.ts`, `input-selection.spec.ts` and `signal-values.spec.ts`. No forced clicks are used to get through covered controls. Visual review includes actual Chrome inspection of the local workbench and captured desktop/touch journeys.

## Verification

- Forge unit suite: 912 tests pass in 96 files.
- Required workspace `pnpm lint`: passes; final run recorded in `.local/forge-everyday-workflow-2026-10-20-final-lint.log`.
- Production `pnpm build:forge`: passes; final run recorded in `.local/forge-everyday-workflow-2026-10-20-final-build.log`. The existing large-chunk advisory remains.
- CSS registry: 1,510 exact classes; all shadcn rules remain enabled.
- Home: 4 desktop/touch cases pass, including six-locale 390px checks.
- Construction, readable catalog and reusable-chip catalog: all 6 desktop/touch cases pass; the final two narrow reruns also pass. These journeys include 26 clean accessibility scans and no page errors.
- Workbench entry: 3/3 cases pass at 1440×900, 1024×768 and 800×1280 touch. Opening panels on a blank compact circuit retains the full canvas width; Escape cancels before closing the pane.
- Wide signal values: desktop and touch pass after the actual overlapping-menu defect was corrected; the touch Export check completes with Inspect open.
- Input parity: desktop and touch cases pass across all logical dimensions and rotated sources.
- At 320px, the actual header scroll width is 320px with no horizontal document scrolling. The French/Hindi picker is at x=8px, width=304px, retaining at least 100px for text entry. Its `01` signal control remains visible.

The rebuilt production preview returns HTTP 200 at `http://127.0.0.1:4173/`. Actual Chrome verification confirms the new Resume action opens the user's saved GPU circuit. Native proof artifacts remain in `apps/forge/test-results/`, and release captures are linked above.

The separate wire-preview consistency issue is tracked as `sf-nj8.22`: mouse and keyboard compatibility feedback should agree about bus widths and disclose existing-driver replacement. Actual final Chrome review also found excessive unselected value annotations in the dense GPU overview; contextual signal detail is tracked as `sf-nj8.23`. This refinement does not assert novice observation, a usability score or readiness for physical GPU/PCB design.

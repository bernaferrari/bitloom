# Readable signals and deliberate wiring — 2026-10-20

This pass addresses two everyday obstacles: signal labels covering a dense circuit before anything is selected, and wiring feedback that does not explain whether a drop is valid or replaces a working connection. The circuit document and simulator remain authoritative across schematic, 2.5D and 3D views.

| Before | After | Why |
| --- | --- | --- |
| Resuming the nine-part GPU displayed dozens of port-value labels at overview scale | Contextual detail keeps the overview quiet and explains the selected part or wire and its connected neighborhood | Make circuit structure readable before asking the user to interpret every value |
| Signal visibility was a binary icon control | Signals offers Contextual, All available values and Hidden, with descriptions and a visible mode | Make the amount of explanation deliberate and recoverable |
| Small teaching circuits and port-dense circuits shared a broad part-count cutoff | Small circuits retain full explanations; both part count and port count determine a quiet overview | Preserve early teaching without overwhelming a circuit containing a few complex parts |
| Static labels and moving values could compete everywhere | Quiet overviews retain actual wire states and bounded transport tokens | Show that the machine is working without filling every port with a label |
| All mode could spend its 3D label budget on offscreen components | Current camera visibility is considered before the label budget; the selected neighborhood has priority | Keep inspecting a large circuit useful while panning, including when paused |
| Mouse, touch and keyboard wiring used different compatibility decisions | One shared assessment resolves current port direction, width and existing drivers | Preview the same operation that the editor will actually accept |
| An incompatible nearby port could be skipped in favor of a seemingly valid target | The actual candidate stays targeted with a named reason, exact widths and recovery guidance | Explain an unsuccessful attempt without silently changing its destination |
| Replacing an input did not disclose its consequence before release | The preview names the prior driver and says Undo restores it | Give people confidence to change a working design |
| Pin names could be indistinguishable or expose raw IDs | Gate inputs use A/B, single ports use Input/Output, and explicit package/chip pin names are preserved | Make the destination recognizable across the canvas and navigator |
| A dense 3D overview hint could overlap the active wire preview | The overview hint yields to the current wiring task | Keep one clear instruction visible at a time |
| Invalid or duplicate edits could alter topology or history | Invalid edits are no-ops; existing connections retain their route; deliberate replacement is one Undo step | Keep experimentation and recovery predictable |
| Reconnection and Quick Add could bypass compatibility policy | Endpoint reconnection and matching-port choice use the same assessment | Keep convenience workflows truthful |

## Evidence

- The same paused GPU and camera in 3D: [Contextual overview](images/forge-signal-detail-3d-contextual-1440x900.png), [All available values](images/forge-signal-detail-3d-all-1440x900.png), [selected shader](images/forge-signal-detail-3d-selected-1440x900.png).
- Touch framing of the same comparison: [Contextual overview](images/forge-signal-detail-3d-contextual-800x1280-touch.png), [All available values](images/forge-signal-detail-3d-all-800x1280-touch.png).
- [Schematic contextual overview](images/forge-signal-detail-2d-contextual-1440x900.png), [2.5D selected detail](images/forge-signal-detail-iso-selected-1440x900.png).
- [320px disclosure above compact panels](images/forge-signal-detail-320-overlay-1440x900.png), [Workshop popup coordination](images/forge-signal-detail-workshop-popover-1440x900.png).
- [Touch width mismatch](images/forge-wire-mismatch-schematic-800x1280-touch.png).
- [Desktop replacement preview](images/forge-wire-replacement-schematic-1440x900.png).
- [3D replacement preview](images/forge-wire-replacement-3d-1440x900.png), [dense 3D mismatch on touch](images/forge-wire-dense-mismatch-3d-800x1280-touch.png).
- [Keyboard replacement disclosure](images/forge-connection-navigator-1440x900.png).

The keyboard journey imports a circuit containing an existing width mismatch, rejects a new incompatible connection, connects a valid source, replaces it with a different live value, and undoes that replacement. Actual exported topology confirms that the unrelated imported mismatch and manual route survive. Undo returns the output to its previous value and driver.

The pointer journey uses actual desktop and touch drags. It checks the initial neutral preview, width mismatch, same-direction rejection, named replacement, Escape cancellation, valid connection, same-component feedback, endpoint reconnection and Undo. A new wire dropped on empty schematic space still opens Quick Add. No forced clicks bypass covered controls.

Signal comparisons capture the same paused GPU and camera before and after changing detail mode. The proof checks exact runtime arrays, unknown masks, node state, clock ticks, document, camera and edit history. Selecting the shader reveals its observed output in each logical view. Resuming demonstrates actual transport at readable zoom. Separate checks preserve legacy Hidden preferences, keep the disclosure usable above compact panels at 320px, and close Workshop's sibling Factory popup when Signals opens. Peer review also caught and fixed note-only selection hiding small-circuit explanations in 3D and the trigger tooltip covering its own disclosure.

See [the signal-detail report](forge-contextual-signals-2026-10-20.md) for density budgets, motion limits and the complete cross-view capture set.

## Verification

- Forge unit suite: **950 tests pass in 101 files**. The added coverage includes live port definitions, mismatched widths, duplicate routes, replacement and reconnection Undo, imported topology, 32-bit chip boundaries, small lessons, dense-port detection, selected neighborhoods, partial unknowns and presentation-only preferences.
- Required workspace `pnpm lint`: passes. Log: `.local/forge-readable-wiring-final-lint-2026-10-20.log`.
- Production `pnpm build:forge`: passes. Log: `.local/forge-readable-wiring-final-build-2026-10-20.log`. The existing large-chunk advisory remains.
- CSS registry: **1,519 exact classes**, with every shadcn rule enabled.
- `git diff --check`: passes.
- Keyboard wiring: desktop and touch viewport cases pass, including clean dialog accessibility scans and no page errors. Log: `.local/forge-connection-navigator-final-2026-10-20.log`.
- Pointer wiring: **6/6 journeys pass**, covering desktop and touch in schematic, 2.5D and 3D. Captures include valid, replacement, invalid and dense overview targets. Artifacts: `apps/forge/test-results/wire-preview-2d-dense-final/` and `apps/forge/test-results/wire-preview-gl-final/`.
- Existing learning journeys now choose explicit signal modes through a shared native helper. The schematic mode-preservation journey passes on desktop and touch, including persisted choices, unchanged document and disabled Undo/Redo. Artifacts: `apps/forge/test-results/signal-mode-legacy-compat/`.
- Signal detail: desktop and touch GPU journeys pass across schematic, 2.5D and 3D, with exact paused comparisons, selected output observations and real transport at readable zoom. The paused 100-gate far-end All case passes on desktop and touch after deselection; offscreen parts cannot consume that visible gate's label budget. Legacy Hidden preferences and compact menu coordination also pass.
- Physical callouts and compact Workshop: final desktop/touch regressions pass **4/4**, including sleeve anchors, dashed leaders, label collision checks, Hidden semantics, true touch menu operation and unchanged document/history.
- Existing desktop 3D teaching regressions pass **2/2**: running GPU overview collision/readability checks and gate-junction truth with ordinary source-click Contextual selection. These use explicit All only when inspecting every independent gate; no Select All workaround conceals the normal selection path. Artifacts: `apps/forge/test-results/legacy-signal-gl-regression/`; log: `.local/legacy-signal-gl-regression.log`.

The production preview is rebuilt at `http://127.0.0.1:4173/`. Actual Chrome verification resumes the saved GPU and confirms the Contextual control, quiet overview, explanatory mode choices and focus return after closing the disclosure. The stopped preview initially exposed an older offline-cached build; restarting the server and refreshing confirmed the new assets, rather than treating cached UI as verification.

## Limits

All available values remains bounded and collision-aware; it is not a promise to draw every port label simultaneously. Quiet contextual views keep real transport observations rather than inventing a second simulation. In 3D, moving bit glyphs retain the existing minimum readable size: a distant overview shows wire states and clock activity, and zooming in reveals legible moving values. Existing imported mismatches are preserved rather than silently repaired.

Wire-to-empty-space Quick Add still creates the part and connection as two Undo entries. A model-level transaction is tracked separately as `sf-nj8.24`; this pass does not hide that boundary with UI history manipulation. These refinements do not establish novice usability, professional sign-off, or physical GPU/PCB design readiness.

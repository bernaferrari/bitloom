# A quieter circuit workbench

This refinement addresses the user's report that the editor feels polluted and hard. It reduces competing controls and repeated explanations while preserving construction, simulation and deliberate inspection.

| Before | After | Why |
| --- | --- | --- |
| Parts and Inspector occupied permanent rails, including when neither helped the current task. | The circuit uses the full workspace. Add opens the appropriate picker; selecting a component opens one contextual Inspector. | The machine should be the dominant object on screen. |
| Four view choices, analysis tabs, camera instructions and construction controls competed at rest. | The header shows the current View, labeled Signals and Analyze. The 3D construction and camera controls share one dock. Secondary camera actions open on request. | Keep frequent actions visible and group secondary tools by purpose. |
| Selecting a gate labeled neighboring components and repeated its equation on the canvas and in Inspector. | A selected gate shows its own ports. A selected wire shows its exact endpoints. When Inspector explains the gate, the duplicate floating equation and explanatory body tooltip disappear. | One interaction should establish one clear focus. |
| Port values, links to neighbors, component settings and truth tables formed a long uninterrupted Inspector. | Live values, rules, unknowns and width errors stay direct. Trace connections, Component settings and truth tables are deliberate disclosures. | Understanding a result should take less scanning; deeper investigation remains available. |
| The first overlay implementation covered a selected AND on the touch viewport despite passing interaction tests. | Contextual panel placement is checked against the renderer's actual selected-object screen bounds, with content height constrained to available space. | A panel must not hide the object it explains. Visual QA must catch failures that functional checks miss. |
| Automatic Quick Add could put a new part directly on an existing gate. | Free anchors stay exact; occupied anchors find the nearest clear grid position using rotated component and custom chip footprints. | Adding a part should not begin with untangling a stack. Manual placement and wire-origin pin alignment remain deliberate. |
| Filtering under a stationary cursor could change the keyboard choice from AND to NAND. | Hover selection follows actual pointer movement and resets between picker sessions. Typing and arrow navigation retain their chosen row. | Enter must insert the component the learner selected. |
| An opaque Inspector scroll surface caused the browser to leave a dark rectangle over the touch 3D scene, even though WebGL rendered the correct pixels. | Contextual cards have one vertical scroll owner, a sticky header and a 99% opaque surface; text and controls retain full opacity. | Long properties must scroll without corrupting the circuit view. |

Selection detail changes presentation only. Simulation and transport retain the same circuit and runtime. Selecting an input source still reveals its direct receiving input and supported gate result, so learners can observe consequences. Small unselected teaching circuits retain their full explanation, and Signals still offers All available values and Hidden.

Parts search drafts and Inspector drafts survive panel switches. Following a connection preserves the current view, camera and document history. Experiments retain their recovery controls. Circuit statistics and Save as chip are available through Analyze → Circuit details.

## Verification

Product source was frozen before final verification. Desktop proofs use 1440×900; touch proofs use 800×1280. Narrow chrome checks use 320×844 in all six supported languages.

- `pnpm lint` passes with all shadcn rules enabled and 1,538 registered exact Forge CSS classes.
- `pnpm --filter @signal-foundry/forge exec vitest run src --maxWorkers=2`: **1,000 tests pass across 108 files**.
- `pnpm build:forge` and `git diff --check` pass. Existing large-chunk build warnings remain.
- Contextual panels, occupied-center keyboard Quick Add, and long Inspector scrolling: **6/6 native cases pass**, repeated against the production build at port 4173. The checks include pointer/wire/Navigator selection, all three selected port labels, unchanged camera and original part positions, one Undo/Redo, sticky Close, settings/Trace reachability, and accessibility.
- Wide values: **2/2 cases pass**, including 32-bit binary/hex/decimal, partially unknown buses, signal navigation, rotated sources, unchanged history/camera and accessibility.
- First lesson and command dialogs: **4/4 cases pass**. The lesson requires both the real wire and operating the switch; dialogs retain keyboard focus and recover from empty searches.
- Chrome workflows cover 2D, 2.5D and 3D on desktop/touch, actual Add/Undo/Redo/Run/Analyze, six-language 320px control geometry, label/name agreement and camera access. The maintained matrix passes **9 cases with one intentional desktop skip** for the touch-specific compositor check.
- Saved-circuit keyboard editing and view switching, live professional Inspector navigation, Workshop Properties, focused GPU values and exact source/wire scope all pass on desktop/touch. Final interaction verification passed eight cases, then the two professional Inspector cases passed after scoping their test locator to the actual exposed Inspector rather than retained hidden Circuit details.
- The compositor regression compares actual page screenshots with the opaque WebGL framebuffer in the mirrored footprints of **both the scroll body and sticky header**. It was observed failing before each surface correction, passes for 2.5D and 3D, and passes against the final production build. Text/control opacity and renderer settings are unchanged.

Representative final screenshots:

- [Full canvas at rest](images/forge-contextual-panels-blank-1440x900.png)
- [Selected AND](images/forge-contextual-panels-selected-1440x900.png) and [touch selection](images/forge-contextual-panels-selected-800x1280-touch.png)
- [Focused 3D shader](images/forge-signal-scope-3d-gate-1440x900.png) and [complete touch 3D scene](images/forge-chrome-gpu-inspector-3d-800x1280-touch.png)
- [Automatic insertion clearance](images/forge-quick-add-clearance-1440x900.png)
- [Long Inspector with reachable Close](images/forge-inspector-long-content-800x1280-touch.png)

The [selection report](forge-selection-explanations-2026-10-20.md) records scope and runtime invariants. The [chrome report](forge-chrome-refinement-2026-10-20.md) records localized controls and compositor diagnostics. Native runs use disposable contexts; no user saves are cleared. The existing user browser could not be reattached while the Mac was locked, so fresh production verification used an isolated browser.

This is an interaction refinement, not a claim of production readiness for PCB design or a measured 9/10 user experience. The separate wire-to-empty-space Quick Add history transaction follow-up remains tracked as `sf-nj8.24`.

# Workbench navigation refinement — 2026-10-15

This pass connects four everyday actions: find a component, inspect its actual signals, follow a connection, and frame the part of the circuit being studied. It builds on the earlier first-pixel and 3D presentation work.

| Before | After | Why |
| --- | --- | --- |
| Narrow tiles truncated component names; category grouping could bury the best search match. | Compact rows retain full names, saved chips appear first, and typed queries use one ranked results list. | People can recognize and place the part they requested. |
| QuickAdd silently capped typed results and intercepted native text-editing keys. | Every match is reachable with arrows; Home/End and Shift selection retain native input behavior. | Search behaves like a familiar tool. |
| Enter started placement while focus stayed in the search input. | Focus moves to the held result, so Escape cancels placement immediately. | Starting an action also provides a predictable way out. |
| The Inspector led with generic settings and a truth table. | The selected component's name, observed equation, port words, rule, and connection links appear first; the truth table is optional. | The working machine explains itself before asking for configuration. |
| Inspecting a neighboring component required returning to the canvas. | Upstream/downstream links select the actual connected part and move keyboard focus to its live signals. | Tracing an unexpected value becomes a continuous activity. |
| Following a connection inside Workshop Properties closed the panel. | Explicit in-panel navigation preserves the same dialog and focuses the destination; ordinary canvas selections still close it. | Lessons support the same uninterrupted debugging path as the full workbench. |
| 3D Fit and zoom shortcuts did not control the displayed camera consistently. | Dock buttons and shortcuts frame the circuit/selection, zoom, and restore the viewing angle through the existing camera model. | Recovery is visible and independent of hidden 2D camera state. |
| Fit selection framed the housing while cropping cable sleeves and output words. | Framing includes rotated physical pin extents and raised value anchors, with screen space reserved for readable port words. | A close view shows the complete operation. |
| A second touch could join an unfinished component edit. | Camera takeover cancels the tentative drag while preserving the document and redo history. | Two-finger navigation is safe to explore. |
| Keyboard wiring retained focus on the source port and left unavailable history actions enabled. | Starting a wire focuses component selection; Undo/Redo reflect real history; width conflicts explain splitters/mergers. | The next useful action is reachable, and disabled connections have a reason. |
| Reusable chips lost their definition names in keyboard navigation; long labels overflowed controls. | Chip identity and custom instance labels remain visible throughout wiring; labels wrap within narrow dialogs. | Larger reusable designs remain distinguishable and reachable. |

The Circuit Navigator, signal Inspector, catalog additions, and camera dock labels follow the six supported interface languages. Live signal values come from the existing simulation engine; this work adds no second evaluator or physical-electronics claim.

## Evidence

- [Catalog checks and all three viewport journeys](forge-part-catalog-2026-10-15.md).
- [Desktop camera recovery](images/forge-camera-recovery-1440x900.png).
- [Touch camera recovery](images/forge-camera-recovery-800x1280-touch.png).
- [Live 4-bit observation and connection tracing](images/forge-signal-inspector-live-1440x900.png).
- [Workshop Properties on touch](images/forge-workshop-signal-inspector-800x1280-touch.png).
- [Selected GPU shader, with every port visible](images/forge-camera-selected-gpu-shader-ports-1280x720.png).

The optional truth table now observes defaulted input pins through the same helper as Live signals. A real 1-bit adder with unconnected Cin=0 highlights the correct row as its connected inputs change.

Native verification covers three catalog viewports (including touch), four camera/lesson journeys, four live-Inspector/Workshop journeys, and two keyboard-wiring journeys. The narrow-label regression uses a 390×844 dialog and a long unbroken signal name; its controls remain in bounds and it completes an actual connection. Catalog and Inspector accessibility scans report zero violations; camera and lesson checks also pass their scans. Browser contexts are closed after the checks.

The Inspector proof imports a real four-bit XOR circuit through Open file, observes `0111 XOR 0011 → 0100`, changes a source through its actual control, and observes `0101 XOR 0011 → 0110`. Connection tracing preserves the camera, persisted topology, and an existing undo entry. It also verifies the Workshop dialog's upstream/downstream navigation, close, and reopen behavior.

## Aggregate checks

- Full Forge suite: **782 tests passed in 83 files**. [Log](../../.local/forge-navigation-refinement-tests.log).
- Required repository `pnpm lint`: **passed**. The CSS registry contains 1,471 exact declared Forge classes; all shadcn rules remain enabled. [Log](../../.local/forge-navigation-refinement-lint.log).
- `pnpm build:forge`: **passed**. [Log](../../.local/forge-navigation-refinement-build.log).
- Both keyboard journeys passed, including actual phone-sized long-label wiring. [Log](../../.local/forge-navigation-native.log).
- All four Inspector/Workshop desktop and touch journeys passed; six accessibility scans returned zero violations. [Log](../../.local/factory-signal-inspector-native.log).
- Selected-port framing geometry is covered across all four component rotations and both orthographic and perspective views in a 740px-wide canvas.
- The real GPU close-up passed native verification at 1280×720: all three shader port labels remain visible and in bounds, every sleeve corner fits, and the orbit angle remains unchanged. A regression also confirms that a neighboring body cannot hide the output word when a clear additional label row is available.

UI Review verdict: **Ship it** for this scoped workbench refinement. Cross-review and rendered checks caught and resolved the Workshop panel closure, search focus/caret problems, chip identity loss, long-label overflow, default-input truth-row inconsistency, and selected-port cropping/label obstruction.

Production builds retain the existing large-chunk advisory; successful lint retains existing repository warnings. This scoped work does not establish professional PCB/GPU verification or replace novice usability observation.

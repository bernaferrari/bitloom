# Continuous circuit design — 4 October 2026

The product direction is a beautiful progression from a first logic circuit to complete electronic systems and physical PCB design. This pass repairs breaks in that progression after the [circuit maker refinement](./circuit-maker-refinement.md). The delivered workspace continues to edit digital circuits; the [logic-to-PCB plan](../product/logic-to-pcb.md) defines the physical device and board models still required.

## Delivered interactions

- **Move the same parts in every view.** Dragging a part in orthographic 2.5D or perspective 3D previews its new position on its own floor. Editable selected parts move together. Pins and attached routes follow; camera position and the saved document stay unchanged during the preview. Release commits one ordinary undo operation. Escape, pointer cancellation, lost capture, a second touch, view changes and permission changes cancel safely. Shift-drag and background gestures retain camera navigation.
- **Trust the preview.** Route previews use the same terminal stretching as committed edits, including bends, fixed junctions, legacy geometric endpoints and rotated centered pins. Indexed attachments and anchor reference counts avoid sweeping every wire for every selected part. Live per-part permission checks read the authoritative Yjs maps without materializing the whole document; release validates the entire gesture against a fresh snapshot before writing.
- **Run sequential circuits in spatial views.** Circuits containing a clock expose the existing clock-edge action. Busy state prevents overlapping steps. The actual flip-flop browser fixture captures D into Q while the document revision remains unchanged.
- **Follow learning goals to useful controls.** The display workload goal opens Mission and focuses its real Run button after loading. Opening the panel earns no progress and does not run the circuit. The main toolbar, spatial toolbar and Mission use the same explicit user-run boundary; accepted simulation transactions remain the evidence for progress. Intervening user input cancels delayed navigation and focus.
- **Read and recover comfortably.** Inactive-floor parts and wires retain stronger contrast. Placement and active dragging have appropriate cursors, and busy controls have a visible disabled state. Undo depth follows the actual history updates instead of a captured mutable stack.

## Browser verification

| Check                      | Result                                                                                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build           | `pnpm build` passes with the existing bundle budgets                                                                                                     |
| Spatial acceptance         | 21 cases pass across 1440 × 900, 1024 × 768 and touch-enabled 800 × 1280                                                                                 |
| Earned first-hour sequence | Real wiring, prediction, duplication, reusable chip, Mission Run, workload and demand transitions pass                                                   |
| Broader desktop regression | 16 cases pass: keyboard building/focus, packed-worker simulation, palette placement, portable remix, shared editing, Score Machine and selection history |

The final focused test run passes 31 model tests and 46 rendered UI tests. Direct movement acceptance checks actual saved coordinates, source/target identities, terminal positions, one-step undo, redo, Escape cancellation and reload in both spatial modes. The clock acceptance observes real D, CLK and Q values. The learning test asserts advancement immediately after Mission Run, before any later toolbar action can conceal a broken handoff. No forced clicks or relaxed circuit/history assertions were used.

Two test assumptions were corrected during review: saved wire endpoints may use the supported property representation, and compact layouts already close the library when selecting a part. The final tests inspect both supported endpoint representations and operate only visible closing controls.

The production bundle reports 166 KiB initial JavaScript, 233 KiB core editor and 2,199 KiB lazy JavaScript (gzip). No budget was increased. The 1,000-part model regressions verify bounded document and route reads; they are not a frame-rate benchmark or a user preference study.

Logs: [build](../../.local/continuous-design-build.log), [lint](../../.local/continuous-design-lint.log), [spatial matrix](../../.local/continuous-design-browser-spatial-matrix.log), [earned campaign](../../.local/continuous-design-browser-campaign.log), [desktop regression](../../.local/continuous-design-browser-regression.log), [models](../../.local/continuous-design-models.log), [rendered UI](../../.local/continuous-design-rendered.log).

## Actual application view

The manually reviewed half-adder contains six parts and six wires on three saved elevations. A is high, B is low, SUM is high and CARRY is low. A gate was moved on the Logic floor while Inputs remained the active placement floor, then restored with Undo; live signals remained connected.

![Live half-adder after direct manipulation and undo](./refinement-screenshots/continuous-half-adder-3d.jpg)

Additional proof: [desktop direct move](./refinement-screenshots/continuous-1440x900-direct-move-3d.png), [portrait direct move](./refinement-screenshots/continuous-800x1280-direct-move-2.5d.png), [portrait clock capture](./refinement-screenshots/continuous-800x1280-spatial-clock-capture.png).

The next product stage needs real device-to-footprint mappings, physical units and stackup, copper routing and authoritative checks. These spatial circuit floors remain organizational layers. Delight should be judged through observed use and designs people successfully understand, build and share.

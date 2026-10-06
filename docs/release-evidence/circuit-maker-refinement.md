# Circuit maker refinement — 4 October 2026

This second pass refines ordinary circuit editing after the [visual and capability refinement](./product-refinement-2026.md), and adds working orthographic 2.5D and perspective 3D views. All three views edit the same digital circuit. Changing the view does not convert, duplicate or modify the document.

## Editing problems repaired

| Workflow                     | Problem found                                                                                                            | Result                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Find a part                  | “flip flop” produced zero results; some catalog parts required a guessed search                                          | Natural phrase, punctuation, accent and word-order matching; explicit Essentials / All parts browsing; name matches rank ahead of incidental description matches                     |
| Start building               | Recents hid common inputs and gates; the first tile appeared keyboard-focused before interaction                         | Common families stay open under Recents; focus decoration follows actual search or keyboard use                                                                                      |
| Place on a blank board       | The centered guidance card intercepted clicks after choosing a part                                                      | Guidance gives way while placing, so the center of the board remains usable                                                                                                          |
| Draw a wire backward         | Pointer order could be saved as electrical source/target order                                                           | Driver and receiver roles, routing order, widths and validation metadata come from the validated connection                                                                          |
| Correct a wire               | Rejected connections could announce success or report a width mismatch for incompatible directions                       | Rejections keep the drawing workflow usable, explain the actual issue and avoid a false success announcement                                                                         |
| Wire with keys               | Bus target selection could choose a different width; retry could lose the full origin                                    | Compatible target filtering and complete origin retention, including an actual RAM bus connection regression                                                                         |
| Work near overlapping routes | Geometry could report a pin occupied by an unrelated wire                                                                | Saved endpoint identity is authoritative; old point-only circuits retain geometric fallback                                                                                          |
| Rename and position          | Names created undo steps for every keystroke; Escape did not cancel; coordinate Enter did not explicitly commit          | Owned field drafts commit once on Enter/blur, cancel on Escape and reset safely when selection changes                                                                               |
| Inspect a protected design   | Several property and pointer paths remained editable for locked parts or viewers                                         | Inspector controls explain the state; Unlock to edit is direct; document mutations enforce permission/loading guards                                                                 |
| Arrange a selection          | Locked parts participated in transforms; distribution appeared for two items; rectangular rotation drifted               | Actions account for editable parts and minimum counts; quarter-turns preserve the exact center and attached wire terminals                                                           |
| Duplicate repeatedly         | Successive duplicate distances accumulated                                                                               | Every duplicate takes the same two-grid-cell offset; mirrored duplication is a single undo operation                                                                                 |
| Copy, cut and paste          | Group identity, saved data and authoritative connections could be lost; retained branches could contain stale references | Memory data, packed values, chip references, widths, endpoints and junctions survive; new copies have independent groups; Cut retains external/locked branches and cleans references |
| Group and reorder            | Component-backed groups were absent from the group model; order changes could bypass guards                              | Groups derive membership from the document, survive reload and respect locks; stacking order preserves relative order and undo                                                       |
| Save and return to editing   | Downloading disabled the focused control; Escape then reached the board instead of closing Share                         | Save restores focus without stealing it from another dialog; Share owns Escape and returns focus to the active canvas                                                                |
| Review without editing       | Local viewer mode still allowed history mutations; layer actions could retain stale permission callbacks                 | Live permissions guard undo, redo, property changes and layer mutations; viewers can navigate floors without saving a document change                                                |

Native imports assign fresh group identities per sheet and per import. Named canonical groups retain their names through undo/reload; field-only copied/imported groups use the generic “Group” label. The clipboard remains scoped to the project. Orientation flips use the existing quarter-turn representation; arbitrary geometric mirroring is not claimed.

## One circuit, three views

The document bar now offers 2D, 2.5D and 3D. The spatial renderer projects actual XYZ geometry with an orthographic or perspective camera, extruded parts, conventional logic glyphs, live signal colors, layer planes and vertical wire connections. The perspective camera supports orbit, pan and zoom with pitch limits. Each spatial mode remembers its camera; returning to 2D preserves the original camera and restores keyboard focus.

Mouse, keyboard and touch navigation support orbiting, panning, zooming, fitting and resetting. Spatial pin connections and part placement use the existing validated wiring and placement commands, so edits are immediately available in 2D and participate in ordinary undo, redo, persistence and native exports. Permission guards still apply.

The Parts control opens the same searchable library in each view. Click placement and library drag placement intersect the active floor in world coordinates. Native floor selection retains its value across document refreshes; external palette drags finish cleanly over the spatial canvas. Existing layers retain their saved elevations, including custom values. An empty active floor remains available for placement.

Spatial scenes include the complete visible circuit, even when a large 2D circuit has culled parts outside its viewport. Rendering still culls geometry outside the spatial camera. Layer planes are a visual aid; the shared inspector provides precise position and property editing.

Labels, values, glyphs and pins retain readable contrast on inactive floors; small labels sit outside their bodies instead of truncating to a few characters. Specialized instruments such as waveform scopes, seven-segment displays and bit bars retain their richer readouts in 2D. Spatial views currently show these as labeled extrusions.

The renderer loads on first use, caps pixel density, culls off-screen geometry, and coalesces requested frames. It does not run a continuous idle animation loop; the hidden 2D renderer stops while the spatial workspace is active.

## Verification

| Check                                           | Result                                                                                                                                                                  |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build                                | `pnpm build` passes, including bundle budgets                                                                                                                           |
| Repository lint                                 | `pnpm lint` passes: Oxlint, dependency boundaries, UI contracts, maintainability/file budgets and TypeScript checks; existing content warnings remain                   |
| Focused rendered UI tests                       | 52 tests pass across palette, inspector, Share, layer controls, canvas focus, empty state and spatial workspace                                                         |
| Focused model, renderer and collaboration tests | 94 tests pass across search, live permissions, shared spatial commands, scene construction, camera geometry, picking, frame scheduling and document operations          |
| Desktop integrated workflows                    | 20 cases pass at 1440 × 900                                                                                                                                             |
| Final spatial and selection acceptance          | 15 cases pass across 1440 × 900, 1024 × 768 and touch-enabled 800 × 1280                                                                                                |
| Additional tablet workflows                     | Natural search, reverse wiring, palette drag, native nested-chip remix, learning framing and journey checks pass; desktop-only semantic cases are intentionally skipped |

The integrated workflows cover ordinary and keyboard-only building, lazy inspector focus, validated reverse wiring, single-step field commits, viewer restrictions, independent groups, undo/redo, native save/reload, packed-worker simulation and three real Score Machine builds. Spatial acceptance covers camera retention, actual pin wiring, click placement, palette drag placement on the selected floor, Delete/undo, viewer floor navigation without document mutation and accessibility checks. Serious and critical Axe violations are absent in the audited palette, selection toolbar and spatial controls.

The tablet review updated an obsolete visual baseline after comparing the actual layout and corrected one test's stale canvas bounds after panels resized. The final acceptance run passes without forced clicks or relaxed assertions.

The final build reports 166 KiB of initial JavaScript, 233 KiB for the core editor and 2,195 KiB of lazy JavaScript (gzip). CSS totals 45,335 gzip bytes, below the existing 45,500-byte cap. No bundle budgets were increased. These are bundle measurements, not a frame-rate benchmark or a user preference study.

Local check logs: [build](../../.local/spatial-refinement-build-final.log), [lint](../../.local/spatial-refinement-lint-final.log), [desktop workflows](../../.local/spatial-refinement-browser-desktop-final.log), [final three-size acceptance](../../.local/spatial-refinement-final-acceptance.log).

### Actual application views

The manually reviewed half-adder uses six real components and six connections across three saved elevations. Input A is high, B is low, SUM is high and CARRY is low. The same live circuit appears in both spatial projections.

![Live half-adder in perspective 3D](./refinement-screenshots/layered-half-adder-3d.jpg)

![The same live half-adder in orthographic 2.5D](./refinement-screenshots/layered-half-adder-orthographic.jpg)

Additional evidence: [2D starter](./refinement-screenshots/desktop-circuit-flat.png), [complete parts library](./refinement-screenshots/desktop-complete-parts-library.png), [viewer inspector](./refinement-screenshots/desktop-inspector-viewer-state.png), [completed learning challenge](./refinement-screenshots/desktop-score-machine-complete.png), [portrait spatial placement](./refinement-screenshots/tablet-portrait-spatial-floor-placement.png), [landscape camera](./refinement-screenshots/tablet-landscape-circuit-free-camera.png).

## Product assessment

These changes remove concrete obstacles to building, correcting and sharing a circuit. Automated evidence cannot establish that all users will prefer it or that it has surpassed the named products. The remaining Logisim capability gaps are tracked in the [capability review](./logisim-capability-review.md).

The delivered spatial workspace displays digital circuits. Its Logic, Control and Power floors are organizational layers, not fabricated copper layers. Physical footprints, analog simulation, copper routing, electrical design checks, Gerber/drill output and manufacturing workflows require a separate electronics/board model. The [logic-to-PCB progression](../product/logic-to-pcb.md) records that boundary and the intended next stages.

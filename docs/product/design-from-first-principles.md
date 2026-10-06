# Design from first principles

The central job is to help someone turn an idea into a circuit they can understand, test, change and share. A beautiful interface serves that loop. The product earns trust when the result of an action matches the user's prediction and the reason for a signal is visible.

Students, professionals and gamers share this loop: **build → stimulate → observe → explain → improve**. They differ in scale, precision and motivation. Keep a common editor and reveal the tools needed for the current task. Challenges should teach skills that transfer to an unrestricted design; professional work should retain the immediate feedback that makes experimentation enjoyable.

## Decisions that follow

| Principle                                         | Product consequence                                                                                                                                                                              | Evidence or next work                                                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent must be predictable                        | Clicking selects, dragging moves, Shift changes selection, and input activation uses an explicit gesture. A camera gesture changes the view.                                                     | The current refinement separates small pointer jitter from movement, prevents modified selection from pulsing an input, and repairs native double-click activation.    |
| Recovery makes experimentation possible           | Show a preview before committing. A completed gesture is one undo step. Escape cancels the current transient action before leaving the workspace.                                                | Movement preserves group spacing and attached terminals; spatial hover dismisses before Escape returns to 2D.                                                          |
| Signals must describe the actual circuit          | The same measured net value appears on connected pins, wires and explanations. Unknown, floating and unavailable are different states.                                                           | Cross-floor wires now resolve their actual saved endpoints, bus pins retain measured values, and the Why panel preserves simulator drivers and their inputs.           |
| A reusable circuit is an understandable interface | A chip exposes named logical ports, directions, actual wiring and available values. Users should not need to enter its implementation to discover its contract.                                  | The object tree uses canonical component geometry and the existing circuit library for dynamic interfaces.                                                             |
| Complexity should appear with purpose             | Start with the circuit, parts, selection, wiring and simulation. Introduce timing, hierarchy, HDL and physical constraints when the work needs them.                                             | Search exposes truthful port widths and supports real keyboard focus. Advanced panels remain contextual. Scalar/bus interoperability is the next major capability gap. |
| Beauty comes from legibility and coherence        | Quiet surfaces, readable symbols, aligned typography, distinct selection and measured-signal colors, and helpful motion. Preserve contrast across visible floors.                                | Inactive floors remain readable; spatial surfaces and outlines are quieter; only the actual hovered terminal receives the magnet indication.                           |
| Each projection answers a useful question         | 2D supports dense construction. Orthographic depth explains organization. Perspective helps explore relationships. Every projection refers to the same parts, routes, document and undo history. | Switching views preserves the circuit; camera changes and hover do not create document edits. Organizational elevations remain separate from physical board layers.    |

## Interaction contract

- A drag begins after a consistent screen-distance threshold at every zoom. Snap the common translation so a group retains its internal geometry. Preview and commit use the same attachment rules.
- The cursor and feedback identify the current action. Part movement, wiring, placement, navigation and read-only inspection have accurate guidance.
- Every essential action has a keyboard path with real focus. Search clearing returns focus to the owning input. Hover information can be reached, read and dismissed without an edit.
- Selecting within the object tree keeps that inspection context available on smaller screens. Show one explanation surface at a time; the user can switch between a focused causal inspector and the waveform/probe workspace.
- Inspection walks the simulator's actual causal data. An observation point remains a consumer of a signal, rather than being described as an electrical driver. A measured fallback never invents a driver or an explanation for an unavailable value.
- Name signals by their circuit meaning and retain stable identities underneath. A route label takes priority over a generated terminal name. Technical engine details belong in a disclosure; capability limits should describe the user's available actions.
- The waveform/probe debugger belongs to every projection. Changing the view preserves watched signals, breakpoints and measured history. A plain tree selection clears unrelated wire selection; Shift preserves additive intent.
- Permissions apply to the live action and its commit. Read-only users can navigate and inspect, with controls and wording that describe those actions.
- Interaction work is bounded by changed or visible objects. Hover uses coalesced pointer updates; unused views remain idle. Scale tests protect bounded document reads without pretending to prove a frame rate.

## Next capability work, in order

1. **Remove the scalar-to-bus cliff.** The packed compiler currently rejects a circuit that combines packed parts with ordinary scalar gates or reusable chips. Lower supported scalar primitives into width-one packed gates, with width checks and consistent input driving, before adding packed hierarchy elaboration. Growing a circuit should preserve its working pieces.
2. **Make explanation consistent across models and views.** Add packed driver provenance and an exact-pin/net inspection action in every projection. Translate electrical-check codes and object IDs into named parts, pins and a useful next action.
3. **Turn analysis into an experiment.** Let a user try a truth-table row with temporary runtime inputs, compare expected and observed outputs, inspect why, and restore the prior inputs. Bind the experiment to stable component identities and document revision.
4. **Explain time with recorded evidence.** Show the accepted clock edge and recorded D/CLK/Q changes, including held values. Distinguish logical steps from modeled picoseconds. Reading history must preserve the live circuit state.
5. **Extend into real electronics.** Follow the [logic-to-PCB progression](./logic-to-pcb.md): logical-port to physical-pin mapping, verified devices and footprints, explicit physical units and board stackup, routing constraints, authoritative checks and reproducible manufacturing exports.

## How to judge the result

Automated checks establish behavior, accessibility and regression protection. User delight needs observed use. Have newcomers build, change and explain a small circuit without guidance; ask returning users to predict an unfamiliar interaction before trying it; ask experienced designers to create, reuse and diagnose a larger system. Record completion, errors, recovery, explanations in the user's own words, and what they choose to share. Prioritize the failures that interrupt this loop before adding more controls or decorative effects.

The current [everyday-editing refinement](../release-evidence/everyday-editing-refinement.md) records the implemented changes and their verification. This document distinguishes those repairs from the capability work still ahead.

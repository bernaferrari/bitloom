# Forge learning and signal refinement — 13 October 2026

## Outcome

This pass improves the current React Forge application (`apps/forge`): a gentler first
connection and NAND lesson, correctness-based completion, safe optional experiments,
touch controls that leave pins reachable, and observed signal explanations in schematic,
2.5D, and free-camera 3D views. Close-up gates now contain small roads joining at their
actual logic rule. The simulator supplies every displayed input and output value.

The design direction is a low floor with optional depth. Solving a circuit earns full
completion. Smaller or faster designs are invitations to experiment with a protected copy;
they are not requirements for learning the next concept. Workshop production can continue
at a person's chosen pace while a correct working line unlocks its lesson.

## Review and changes

| Before | After | Why |
|---|---|---|
| Hints and par targets contributed to public ratings | Correct behavior earns complete credit; measurements are optional details | Assistance should help people learn without reducing their achievement |
| Success competed with several ratings and actions | One Continue action, quiet confirmation, optional measurements and experiments | Makes the next step obvious |
| Optimizing risked editing the successful original | Three independent documents: original, protected baseline, editable experiment | People can explore freely and return safely |
| An experiment could become stale after an edit | Editing invalidates its result; Keep requires a current passing check | A successful old check cannot validate a different circuit |
| Saved experiments could retain campaign or factory context | Independent sandbox documents and detached undo history | Reopening or undoing an experiment cannot advance unrelated progress |
| Repeated copies could have identical Recent names | Localized distinct version names | Makes saved work recognizable |
| A working Workshop line could be held behind a stock quota | Check the real line to unlock its concept; delivery still uses real produced stock | Learning remains available without artificial throughput pressure |
| First-wire completion could come from automatic truth-table playback | A genuine user flip lights the actual lamp before the first lesson completes | Connects the person's action to an observable result |
| First-wire and NAND instructions presented too much at once | Connect, flip, then discover NAND through one actionable step at a time | Reduces the amount a beginner must infer |
| A lesson could diagnose a circuit while someone was dragging | Checks wait until the gesture and held placement finish | Avoids distracting feedback during construction |
| The lesson circuit could load behind its instruction card | Initial Fit consumes the pending load and measures the actual lesson and hotbar | Pins start in the usable canvas region |
| Continue could leave the chosen 2.5D or 3D view | Consecutive lessons retain the chosen editable view | Keeps the person's preferred way of building |
| Every placement kept a part attached to the cursor | Campaign and professional editing place once; Shift repeats; Workshop keeps continuous building | Ordinary editing and production each match their expected rhythm |
| Selecting a gate could open an Inspector over its pins on touch | An explicit Properties button opens a nonmodal section | Ports remain available while building |
| A Properties context change could steal focus | Only explicit closing returns focus to the opener | Selecting another part preserves the person's new focus |
| Permanent sidebars squeezed the compact canvas | Panels start collapsed at compact widths, with one explicit Show panels control | Keeps a useful building area without losing advanced tools |
| Experiment controls depended on an open Inspector rail | Check, Keep, and Return remain reachable when panels are hidden | Safe exploration remains usable on touch |
| Animated wire decoration did not explain the observed bit | Follow signals shows explicit captured 0, 1, and X packets | The moving representation carries information |
| Port values were difficult to inspect in 3D | Pooled projected value labels, selected port names, and actual input/output equations | Lets people trace the same circuit in every editable view |
| The gate's operation was only a symbol or word | Close-up roads converge at Both, Any, Different, or Flip; inversion is a separate stage | Makes the rule spatial while keeping actual values visible |
| An unknown input could be mistaken for an off signal | Amber X stays distinct from a known 0, including partial unknown buses | Makes uncertainty visible instead of inventing a result |
| Low zoom or large circuits could become covered in labels | Bounded focus, zoom-sensitive faces, collision handling, and a zoom hint | Keeps explanations readable and limits rendering work |
| Reduced motion still needed a useful explanation | Static observed values remain; moving packets stop | Preserves information without requiring animation |
| Newly created 3D labels briefly appeared at the canvas origin | Labels start hidden until their first valid projection | Removes a visible loading flash |
| Reset cleared nets without re-driving held external inputs | Reset restores actual switch and number inputs while resetting storage as before | The visible input and simulated signal remain consistent |
| An unlock interrupted the whole screen | A brief, dismissible corner notice | Celebrates progress while allowing construction to continue |

The existing signal and component-family palette is preserved. New chrome and road faces
use the shared theme tokens rather than introducing a competing color system.

## Signal and road model

The roads are a teaching layer on the same logical graph. They do not consume bits or
change simulation timing. Fanout copies a signal to connected inputs. Moving packets keep
the value captured when they entered a wire, even if the live source changes afterward.
Registers still capture on the simulator's real clock edges.

This follows the digital abstraction and clocked storage described in MIT's
[digital abstraction notes](https://computationstructures.org/notes/digitalabstraction/notes.html)
and [sequential logic notes](https://computationstructures.org/notes/sequential_logic/notes.html).
It is a visual interpretation of those rules rather than a model of physical charge motion.

Road faces currently apply to eligible single-bit AND, OR, two-input XOR, NOT, buffer,
and their inverting variants. AND with more than two inputs says All. XOR with more than
two inputs retains its standard view because odd parity is not pairwise difference.
Bus gates retain observed port values; a per-bit road explanation needs a separate design.
The independent inversion mark remains neutral: no unobserved intermediate value is invented.

The 2D layer caps focus at 32 parts, 128 pins, and 48 packets. Its road nodes and labels are
updated imperatively. The 3D layer caps 160 labels, 96 packets, and 1,024 glyphs; junction
faces reuse at most 16 textures with at most eight inputs each. Geometry and eligibility
are cached until the document or focus changes. Camera frames update projection and
visibility; React does not render each animation frame. Reduced motion and hidden-page
states stop decorative travel while preserving static observations.

## Validation

Final validation results are recorded below after the final visual corrections.

Browser checks use supported JSON imports, native pointer/touch/keyboard actions, and
exported or persisted project data. They do not inject private editor or engine state.
Readonly renderer observations check captured packets and 3D junction visibility.
Chromium is checked at 1440×900, 1024×768, and 800×1280 with touch emulation. Physical
tablet hardware and other browser engines have not been validated by this pass.

## Retained visual evidence

![Close-up gates with actual values in 2D](images/forge-learning-junction-truth-2d-1440x900.png)

![Observed unknown signals and road faces in 3D](images/forge-learning-junction-unknown-3d-1440x900.png)

![Experiment controls on a compact editor](images/forge-learning-kept-standalone-version-800x1280-touch.png)

## Scope

These changes improve digital learning and editing. They do not establish full Logisim,
KiCad, or professional PCB feature parity. Forge's Board preview remains a visualization;
the older Solid Studio (`apps/web`) has a separate physical-board model. A verified
logical-to-physical realization with device package pins, power, ground, units, and copper
connectivity remains a substantial future milestone. Student and engineer usability sessions
are still needed to measure discovery, learning, editing speed, and enjoyment.

## Reproduce

```sh
pnpm dev:forge
pnpm test:forge --maxWorkers=4
pnpm build:forge
pnpm lint
FORGE_PLAYWRIGHT_REUSE_SERVER=1 pnpm --filter @signal-foundry/forge test:e2e learning-experiments.spec.ts
```

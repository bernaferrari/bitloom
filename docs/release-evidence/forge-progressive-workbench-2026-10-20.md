# Progressive circuit workbench refinement

This milestone implements the accepted simplicity direction. It does not establish subjective preference or comparative superiority. Human sessions remain outstanding; the [matched-task protocol](forge-equivalent-task-study-2026-10-20.md) is ready to run.

## Before / after / why

| Before | After | Why |
| --- | --- | --- |
| Six components and prewired address/write support before the first light | A switch and a light, with no wires; operate the real light, then deliberately Continue to add the screen | The first interaction teaches one causal relationship. The next apparatus arrives after it has a purpose. |
| GPU overview exposed nine primitive components and ran at 250 Hz | Three actual stages: Scan positions → Compute colour → Display, at 32 Hz | The visible machine has three understandable jobs. Internals remain real and editable. |
| Entering a chip compiled it in isolation, losing live parent context | Navigation resolves a specific placed instance inside one running main circuit | Exploring a machine preserves its scanner, memory, ticks and live parent inputs. Reused instances retain separate state and waveform identity. |
| Parent-driven inputs looked like local test switches | Boundaries show their observed values and explain that the parent drives them; standalone definitions remain editable test benches | A visible control must perform the action its appearance promises. Unknown values stay unknown. |
| Gate Inspector repeated equation values in a second full port list | One labeled live equation, one rule; detailed types, widths and traces open deliberately | Each piece of primary information appears once. Wiring problems remain visible, including errors on omitted wide-component ports. |
| Dense idle designs scattered moving binary words around the whole circuit | Contextual overview stays quiet; selecting a component or wire reveals its attached transport | Movement answers the user’s current question. Small primitive lessons retain explicit values; All remains available. |
| First lesson presented the professional control hierarchy | Essential construction and recovery stay direct; Tools holds additional parts, signal detail and analysis | Beginners see a smaller starting vocabulary while using the same editor. |
| 3D presented a low perspective over a thick, bright slab | Higher reading angle, narrower perspective, darker backdrop, thinner support, softer floor shadow | Ports and labels receive more visual emphasis while free orbit remains available. |

The old flat GPU is preserved as a native regression fixture. Dense-label, camera-framing and compositor checks still exercise it; the new overview has its own real shader-edit / Undo / return workflow. Existing saved flat projects are not migrated or rewritten.

## Verification

The final source snapshot passes **1,074 Forge tests in 117 files**, full-repository `pnpm lint` (including package typechecks), `pnpm build:forge`, and `git diff --check`. Logs: `.local/forge-simplicity-final-tests.log`, `.local/forge-simplicity-final-lint.log`, `.local/forge-simplicity-final-build.log`. Execution logs are intentionally ignored by Git. The build retains the existing large-chunk warnings; this milestone does not claim a bundle-performance improvement.

The exact GPU simulation comparison checks every X/Y/RGB/clock value and every framebuffer byte over 1,024 half-clock edges (two frames). A second proof edits the actual inner XOR to AND and checks every resulting pixel, while retaining scanner and framebuffer state.

The two native GPU workflows pass at desktop 1440×900 and touch 800×1280. They use actual 3D double-click / double-tap entry, inspect a parent-driven value, edit the inner shader, Undo/Redo, return through the breadcrumb, and observe the changed live framebuffer. Log: `.local/gpu-three-stages-native-final.log`.

Dense saved-circuit tests retain their default-framing checks for the exact selected port values
and the single Inspector equation. Moving-word provenance is checked after an explicit readable
close inspection using public zoom / Fit selection. Short wires can omit moving words when port
labels or the Inspector leave insufficient room; static observed values remain available. The
test does not select every component or claim that every selected cable always animates.

The targeted native release matrix covers **34 passing unique cases and two intentional
viewport skips** across desktop 1440×900 and touch 800×1280:

- 12 first-pixel lesson, localization, keyboard, repair and real-framebuffer workflows. The final
  four-case rerun covers the completed journey and the new unobstructed Continue transition on both
  devices. Logs: `.local/forge-paced-first-pixel-native.log`, `.local/forge-paced-first-pixel-rerun.log`.
- Two actual three-stage GPU workflows. Log: `.local/gpu-three-stages-native-final.log`.
- 10 dense-circuit compatibility cases and two intentional viewport skips: camera framing,
  physical port anchoring, floor notes, selected value scope, touch compositor and signal-detail
  controls. Initial motion-test failures were corrected by observing one atomic animation frame and
  using deliberate readable public camera framing. Logs: `.local/forge-paced-flat-compatibility-native.log`,
  `.local/forge-paced-traffic-close-native.log` (desktop pass), `.local/forge-paced-traffic-touch-native.log` (touch pass).
- Six Inspector / wide-value cases, including unknown bits, numeric formats, trace focus,
  unchanged document/history/camera and accessibility. Log: `.local/forge-paced-inspection-native.log`.
- Four wire-jump regressions: projection picking, saved topology, Undo, and actual raised `0`/`1`
  packets across 2.5D and 3D, with reduced motion. The old camera FOV assertion was updated from 38°
  to the intended 32°; geometry and signal assertions were retained. Log: `.local/forge-paced-inspection-jumps-final-native.log`.

![The first lesson begins with a switch and a light](images/forge-first-pixel-start-1440x900.png)

![The GPU presents three real stages in 3D](images/forge-gpu-three-stage-3d-1440x900.png)

## Product limits

This is a digital-logic workbench. The GPU example is a small raster-and-shader learning circuit. This milestone does not add transistor-level electrical simulation, physical GPU design signoff, or a PCB manufacturing workflow. The separate logical-to-physical milestone remains necessary. The wider product epic and real novice/educator validation remain open.

# Light and spatial input hardware — 21 October 2026

The request was to give Light a more distinctive identity and improve the switch/signal in 3D. This pass changes the logical workbench's instruments while preserving existing circuit footprints, pin positions and simulator behavior.

## Design decisions

| Before | Now | Purpose |
| --- | --- | --- |
| Generic circular Light | Rounded square graphite housing, ceramic shoulder and inset illuminated lens | A recognizable instrument that reads clearly at circuit scale |
| State communicated mainly through color | Explicit `0`, `1`, or `X` on the lens | Distinguish an off signal from an unknown signal without relying on color |
| Painted toggle on a flat surface | Recessed rocker with opposite physical detents and etched 0/1 marks | Make operation and current state tangible |
| Static momentary input | Matching plunger that depresses while held | Show the difference between a toggle and a temporary pulse |
| Interactive-looking parent input | Passive inset readout | Show the parent's real value without implying a local override |

![Spatial hardware with high signals](images/forge-io-hardware-3d-high-1440x900.png)

![Spatial hardware with low and unknown signals](images/forge-io-hardware-iso-low-1440x900.png)

The 2D Light and picker share the new lens identity. Configured LED colors are retained for known high states; an unknown input is amber `X`. Text contrast is selected for imported hex colors. A palette preview starts at `0`; a live disconnected Light shows `X`.

## Correctness repairs found during verification

- Missing live 2D input data previously fell through to the preview's `0`. Live missing input now becomes `X`, and the memoized renderer also updates when a part leaves preview context.
- Navigating between occurrences of the same child circuit could retain cached 3D net handles from the previous occurrence. Changes to the instance path now rebuild the instruments, gates and wire bindings without moving the camera or replaying an entrance.
- An existing input-selection test clicked controls through an open Inspector. It now closes that panel, asserts that the intended canvas is unobscured, and targets the actual spatial actuator rather than an obsolete assumed height. This was a test setup problem, not evidence of a product selection failure.
- The repaired touch test then exposed a real click-through: deselecting a canvas part revealed an Inspector beneath the finger, and the browser's compatibility click activated “Explain a change.” The stage now consumes a canvas gesture's click if it is retargeted into a newly revealed panel. Fresh deliberate panel taps and keyboard clicks remain available; the strict test still checks that selection does not change runtime values or event history.

## Verification

- `pnpm lint`: passed across the repository, including CSS registry checks, Oxlint and package checks. Existing warnings remain.
- `pnpm test:forge`: 142 files and 1,243 tests passed.
- `pnpm build:forge`: passed; existing large-chunk warnings remain.
- Twelve distinct native checks passed across desktop and touch focused runs: four hardware checks, two occurrence checks, two complete input-selection checks and four first-pixel checks. After the touch click-through repair, the affected input suite and all hardware/first-pixel interaction checks were rerun successfully.
- Geometry tests cover real footprints, apertures, actual control centers, ray picking, opposite rocker positions, button depression, passive inputs, independent instance colors and resource reuse.
- Native checks exercise desktop mouse and touch, 2.5D and 3D, rotated switches, low → high → low, a genuinely held momentary button, actual rendered pixel differences, modifiers, dragging and one-step Undo, parent-driven 0/1/X and inert boundary clicks.
- A focused occurrence regression checks rendered state and independent simulator values while moving between the same chip definition's zero, one and floating instances. It checks actual pixels, document/history preservation and stable camera pose. This regression drives the same editor context transition used by Watch navigation; it does not claim end-to-end coverage of the Watch panel itself.
- The native first-pixel journey checks the actual SVG Light's `X` → `0` → `1` sequence, task completion/repair, narrow translated layouts and automated accessibility checks.
- The production preview was rebuilt and checked in the user's existing browser tab. A real click on Half adder's new A rocker produced A = 1, Sum = 1 and Carry = 0. The tab is left open in 3D, with the Inspector closed. The temporary test server was stopped; the production preview remains available.

The spatial hardware uses four meshes for a Light, six for a local switch, five for a local button, and four for a passive input. Geometry and neutral finishes are cached. Signal updates reuse existing materials, glyph maps and transforms; they add no point lights, canvas redraws or independent animation clocks. Per-instance materials are disposed when parts are removed, and the scene owns shared cache cleanup.

## Scope and remaining limits

These instruments visualize digital logic states. They do not model analog LED brightness, current, voltage, contact bounce or a physical LED's polarity. Board/PCB package artwork and the 2D switch remain separate. Existing broader product work and the previously tracked intermittent endpoint/selection issue `sf-nj8.35` are outside this pass.

Automated state and interaction checks support correctness; they do not establish that the design is delightful to children, students or professional engineers. That still needs human use.

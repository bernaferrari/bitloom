# Forge — design direction

## The world: silicon, drawn like a map

Build a logical circuit, inspect how its signals work, and explore the same design in space.
The die-and-package metaphor makes this progression tangible. Keep its meaning explicit:
logical simulation and camera projections are available; physical realizations need verified
electrical models and pin mappings.

| Level | What you see | Real-life equivalent |
|---|---|---|
| **Schematic** (where you build) | Logical gates and signals drawn on a calm grid | A logical model; its coordinates are not manufactured standard cells or metal routing |
| **Chip** | A reusable logical circuit with named ports | A logical interface; grouping it does not assign a physical package or supply pins |
| **Board preview** | A generated visualization of components and connections | A teaching preview; real pads, copper layers, and manufacturing checks require an explicit realization |
| **3D / 2.5D** | The same logical design tilted, with depth and light | A camera projection that preserves the circuit and its identities |

The Workshop is the same die, with **I/O pads** (supply on the left, delivery on the right) at
its edge. These are logical source and sink terminals, rather than verified electrical pads.

Forge is the current React learning/workshop experience. The older Solid Studio in `apps/web`
has a separate project model and the verified physical-board/KiCad workflow. Those capabilities
are not automatically inherited by Forge. The next bridge must map logical occurrence/port/bit
identities to verified devices and numbered package pins before physical placement or routing.

## 3D art direction: the page, standing up

The editable 3D view is the 2D page with height: the same endless dotted canvas, family-tinted gate
tablets with a coloured side, and thick signal cables. Shape, name and signal colour must read
first; add no screws, seams, sockets or other hardware that carries no information. Preserve schematic identities, pin positions,
and signal meaning across cameras rather than requiring pixel-identical colours.

Zero and one are explicit logic values. A moving bit is an information visualization, not a
simulation of individual charge carriers or a claim that gates contain fluid pipes. Input lanes
remain separate until they meet a clearly marked rule stage. A shared output branch carries the
same observed value to each reader. Screens use the same top-left-origin pixel addresses in
2D and 3D.

Motion preference and rendering quality are separate. Actual low-capability hardware and
software rasterizers receive a cheaper renderer, while reduced motion stops explanatory
movement and decorative Home previews. The normal renderer uses soft lighting and shadows;
the fallback retains the same geometry, labels and simulator behavior.

The first-pixel route teaches a live signal, fanout, and state using the real engine. Predictions
are optional experiments, without penalties. Completing the small machine leads into a working
pixel-scanning example; mastery challenges remain optional.

## Learn one relationship, then open the machine

The first lesson starts with only a switch and a light. Connecting and operating them earns an
explicit Continue action that introduces the screen and its support parts in one undoable edit.
The original circuit remains intact. Supporting explanations start closed; the next action stays
visible. Additional parts, signal settings and analysis remain reachable from Tools in the same editor.

The GPU overview is three real components: Scan positions, Compute colour and Display. Its chips
contain the actual scanner and editable shader, rather than decorative groups over a flat graph.
Double-clicking or double-tapping a chip opens it in both schematic and spatial views.

Opening a placed chip inspects that exact instance within the running parent machine. The engine
keeps one compiled simulation root and resolves visible part IDs through an instance path. Counter
and framebuffer state survive navigation and ordinary edits; reused instances keep distinct state
and waveform identity. Parent-driven boundaries show observed values, including unknowns, as
read-only plates. An unused definition can still run as a standalone test bench with editable inputs.
Canonical runtime keys and visible part IDs are separate: use the engine's context-aware lookup
and analysis mapping APIs instead of truncating paths or falling back to a same-named root component.

## Calm canvas — the rules

1. **One voice per element.** At default zoom a part shows at most one short label. Everything
   else appears when inspecting it. A gate Inspector has one rule and one labeled live equation;
   port types, widths and traces open deliberately. Connection errors remain direct.
2. **Values only where people look.** Inputs and outputs (switches, numbers, lights, displays) show
   values. Every overview stays quiet, including small primitive lessons. Selecting a component
   reveals its attached signal transport; operating an input includes the immediate gate's result,
   and selecting a wire reveals that exact route. A readable gate face replaces only the outside
   values and rule it actually explains; narrow or foreshortened faces retain readable fallbacks.
   Static values keep their own bounded port scope. All signals remains a deliberate option.
   A floating unknown never becomes a displayed zero.
3. **Colour budget.**
   - Graphite UI and substrate.
   - Each part family has one muted hue at rest.
   - **One** signal colour means "1"; buses carry a value tint only when highlighted.
   - Red is reserved for errors.
4. **Shapes carry meaning.** Gates use the standard distinctive shapes (AND, OR, XOR, NOT, mux trapezoid),
   which is what MIT and every textbook uses, so learning transfers. Blocks (adder, register,
   counter, RAM) are rounded rectangles with an icon glyph and clean pin names inside the edge.
5. **Type.**
   - Inter for words and JetBrains Mono (or ui-monospace) for numbers.
   - Nothing smaller than 10px on screen; labels disappear before they get too small.
6. **Motion has a job.**
   - A signal changes with a short 120 ms fade.
   - Placement takes 180 ms.
   - Explanatory flow follows the inspected route; whole-circuit transport is an explicit choice.
     Dense idle overviews keep their output alive without scattering moving words everywhere.
   - The Workshop may show flowing items, because flow *is* the information there.
   - Reduced motion retains static observed values without moving words.
   - Live markers show the current simulated net value everywhere on that net. Their travel
     indicates direction, never a delay inferred from drawn cable length.
   - Slow propagation starts paused and advances actual logical gate steps, manually or at a
     readable pace. These steps are explanatory simulation updates, not calibrated nanoseconds.
   - Exposed 3D gate channels and moving markers share one continuous elevated path, including
     visible access leads at the terminals. A connected branch uses the cable's own thickness.
7. **Space.** Parts align to the grid, and pins sit at grid points. Wires get rounded corners and never overlap text.

## Interaction — Figma/FigJam conventions

| Input | Action |
|---|---|
| Trackpad two-finger scroll | Pan |
| Mouse wheel | Pan vertically |
| Shift + mouse wheel | Pan horizontally |
| ⌘/Ctrl + wheel, or pinch | Zoom at the cursor |
| Space or middle drag | Pan |
| Drag the middle of a wire | Move that segment (the route remembers it) |
| Drag a wire end | Re-attach it |

**Changing a part's type** keeps its position and its wires where the pins still match. It drops
labels that only made sense for the old type.

## Litmus test

Would this screenshot sell a $30 Steam game *and* be usable in an MIT lecture? If any element
needs explaining, it is in the wrong place or should not be visible yet.

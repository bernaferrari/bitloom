# Forge — design direction

## The world: silicon, drawn like a map

Real hardware has a natural "powers of ten": **cells on a die → a packaged chip → a board**.
Forge uses exactly that, so the abstraction is honest and never an airplane manual:

| Level | What you see | Real-life equivalent |
|---|---|---|
| **Schematic** (where you build) | Calm, flat cells on a graphite die, metal traces between them | Standard cells and metal routing on silicon, drawn as a clean map |
| **Chip** | Your selection wrapped in a package with pins | Packaging a die |
| **Board** | Chips soldered on a PCB | The thing in your laptop |
| **3D / 2.5D** | The same die, tilted, with depth and light | Looking at the wafer under a microscope |

The Workshop is the same die, with **I/O pads** (supply on the left, delivery on the right) at
its edge — exactly where real chips talk to the world.

## Calm canvas — the rules

1. **One voice per element.** At default zoom a part shows at most one short label. Everything
   else (friendly word, blurb, values on internal pins) lives in the hover card.
2. **Values only where people look.** Inputs and outputs (switches, numbers, lights, displays) show
   values. Wires show *state* by colour, not by text. Bus values appear on hover, or in one pill
   at the driver when zoomed in.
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
   - Nothing loops forever on the schematic.
   - The Workshop may show flowing items, because flow *is* the information there.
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

# Forge Clear — design system

Forge must be the easiest circuit tool ever made, and still exact enough for a TSMC engineer or an
MIT course. A 9-year-old and a chip designer look at the same screen and both understand it without
reading instructions. References: Shapez 2 (one goal, obvious controls, progression by unlocking),
Brilliant.org (calm light learning UI), Figma (precise editing), Turing Complete (puzzle loop).
This document wins over DESIGN.md wherever they disagree.

## Vision

The next-generation Logisim nobody built yet: fun like a game, learn by doing, and powerful enough
to build anything from a MIPS or RISC-V CPU to a GPU, in 2D, 2.5D and 3D. Kids, adults, MIT
students, Cornell teachers and TSMC scientists all use the same tool at their own depth.

- **No magic.** You can open any chip, even an ALU or a whole CPU, and watch it work inside, live,
  in any view. Nothing is a black box unless you choose to treat it as one.
- **Wires are roads (Cities: Skylines).** Kinds of connection look different the way streets differ
  from highways: a 1-bit wire is a lane, a bus is a multi-lane road whose width shows its capacity,
  clock lines and control lines are recognisable at a glance. Same abstraction in 2D and 3D.
- **Everything has a cost you can see (Shapez 2 / Factorio).** Every part shows what it costs in
  time (gate delays) and size (gates/area). Speed, critical path and throughput are visible as
  quiet stats, so people optimise because they want to, never because a level demands it.
  Time comes from one realistic model, `src/sim/timing.ts`: logical effort (d = g·h + p, τ = 3 ps,
  28 nm-class). It is used by the 2D and 3D hover cards, the Timing view and the cost readout.
- **Understand by looking, not by clicking (Shapez 2).** The state that matters is ambient: lit
  wires show values, chip bodies show their cost ("12 gates · 4 steps") at readable zoom, and
  Cities: Skylines-style *info views* (Timing: parts tinted by how late they settle, so the slow
  path glows warm; Activity: how often wires flip; Size) make bottlenecks obvious at a glance.
  Clicking is for changing things, not for discovering them.
- **Debug, benchmark, optimise** are first-class: step, slow motion, timelines, watching values
  inside chips, comparing designs.
- **Never intimidating.** Complexity appears only when someone reaches for it.

## Circuit physics

Apple made digital things obey physical laws so nobody needs a manual. Forge does the same for
circuits: every abstract idea has one physical counterpart, identical in 2D and 3D, and it must be
**true** to how real chips behave. A TSMC engineer should nod; a 9-year-old should get it unaided.
Nothing is decoration, and nothing implies something false (a marker travelling along a wire would
imply a delay that wire length does not cause, so values never travel).

| Idea | Law | Why it is true |
|---|---|---|
| Value | A lit (green) wire is 1, grey is 0, the same along the whole wire at once | A net has one value |
| Bus | A cable of strands, one per bit; its width shows capacity | A bus is N wires |
| Hierarchy | A chip is a box with a lid; open it and it keeps running inside | Chips are circuits |
| Time | Each part takes real time (hover card, Timing skyline) | Logical-effort delay model |
| **Heat** | Parts whose output flips often glow warm and cool down when idle | Switching activity is what burns dynamic power (P ∝ α·C·V²·f) |
| **Clock** | One heartbeat: on each rising edge a single pulse rings every clock and memory part at the same instant | Synchronous logic updates on one shared edge |
| **Conflict** | Two drivers that disagree on one wire spark where they meet | Contention is a real short circuit |
| **Loose plug** | An unconnected input shows an unplugged cable end | A floating input has no defined value |
| Cost (next) | A part's footprint grows with its real silicon area | Area is cost |

**Platforms (next).** Like Shapez 2's space platforms: once you build an ALU (or any chip) it
becomes a sealed platform, value in, value out, that you reuse without thinking about its inside.
You can always open it, but rarely need to. Complexity stays hidden, cost never does: a platform
comes in a few standard sizes chosen by its real area (like Shapez's platform shapes), and carries
its cost on its face (gates · time · area). The whole design shows its total die size, so you feel
your CPU growing.

Shared logic lives in `src/sim/physics.ts`; the 2D and 3D layers only draw it. Reduced motion keeps
static heat and plugs and drops the pulse and spark animation.

## Principles

1. **One thing at a time.** Every screen has one primary action and one goal. Everything else is
   hidden behind a single "More" menu or appears only when relevant (contextual, on selection).
2. **Show, don't label.** A switch looks like a switch, a bulb lights up, a wire is lit green when it
   carries 1. Text is for names and short plain words, never for explaining the UI.
3. **Same rule everywhere.** A concept has one name, one colour, one icon and one shape in every
   screen, panel, table, timeline, 2D and 3D. Never invent a new style for a single screen.
4. **Plain words first, the formal term right next to it.** "AND · both", "Clock · ticks on its own".
   Kids learn the real vocabulary; experts are never slowed down.
5. **Depth on demand.** Truth tables, timing, Verilog, critical path, keyboard shortcuts: always
   one click away, never in the way.
6. **Nothing moves without meaning.** No travelling markers, no decorative loops. Motion is 120–200 ms
   feedback for an action (place, connect, toggle, success).
7. **Realistic objects, flat rendering.** Real-world metaphors (toggle, push button, bulb, 7-segment
   display, chip package) drawn cleanly and flat. No neon, no glow except a lit bulb, no heavy shadows.

## Tokens (src/theme.css is the source of truth)

- Light theme everywhere. Paper `--bg`/`--canvas`, white `--panel` cards, `--line` hairlines.
- Ink `--text` / `--text-2` / `--text-3`. Never pure black, never grey text on grey below 4.5:1.
- **One action colour: `--accent` (indigo).** Primary buttons are solid accent with white text; one
  primary button per view. Secondary buttons: white with `--line-2` border. Ghost: text only.
- **Signal colours are semantic and reserved:** `--sig-high` green = 1 / correct, `--sig-low` grey = 0,
  `--sig-bus` blue = multi-bit, `--sig-x` amber = unknown/unconnected, `--sig-err` red = error/wrong.
  Never use green for a button or red for decoration.
- Radius: `--radius-sm` 8 (controls), `--radius` 12 (cards, popovers), `--radius-lg` 16 (sheets).
- Shadows: `--shadow-1` resting cards, `--shadow-2` floating panels/popovers, `--shadow-3` dialogs.
- Type: Inter. Sizes `--text-xs` 12, `--text-sm` 13 (UI default), `--text-md` 15 (body), `--text-lg` 18
  (panel titles), `--text-xl` 24 (screen titles), `--text-2xl` 34 (hero). Weights 400/500/600 only.
  Mono (`--mono`) only for values, numbers and code.
- Spacing: 4 / 8 / 12 / 16 / 24 / 32. Touch targets ≥ 40 px (≥ 44 on touch).
- Icons: the line icons in `src/ui/icons.tsx` (1.8 stroke). No emoji in UI chrome.
- Focus: `box-shadow: var(--focus)` on `:focus-visible`. Every control keyboard reachable.

## The board (2D schematic)

- Paper board with a faint dot grid. Parts are white with a 1.5 px `--part-stroke` outline.
- Gates use the standard IEEE distinctive shapes; name inside (AND), one plain word under it (both).
- Wires: one thickness; green = 1, grey = 0, blue = bus with a slash and the bit count, amber dashed =
  unconnected/unknown. A dot means connected; a plain crossing (straight through, no jump, as in
  IEEE 315 / KiCad schematics) means not connected. In 3D the crossing cable lies gently over the other.
- Inputs on the left, outputs on the right, signals flow left → right.

### Wire tags (colour and name)

Like the sleeves and markers on a real cable loom, wire tags organise a design and never change
what it computes (`src/model/wireTags.ts`).

- **The signal colour always wins.** A tag colour never replaces green / grey / blue / amber / red.
  It is a short *sleeve*: a casing a little wider than the wire, near each end (and repeated along a
  long unnamed wire), drawn *under* the wire so the live 0/1 colour stays visible through it. In 3D
  it is a real sleeve around the cable.
- **Six tag colours, chosen to collide with nothing semantic:** violet, pink, teal, brown, black,
  olive (`--tag-*` in theme.css; the same hex in `WIRE_TAG_HEX` for 3D). Never use them for UI
  chrome, and never add a green, grey, blue, amber or red tag.
- **A name is a cable marker:** a small white tag with mono text, rimmed in the tag colour, sitting
  on a straight run of the wire; never over a part, its name, a crossing or a branch dot; repeated
  about every 320 px on long wires; one per stretch of a fan-out (a signal has one name). Hidden
  when zoomed out below 60 %; the sleeves still show.
- Set from the wire's right-click menu, the inspector, **L** (name, also Enter / F2 on a wire) and
  **C** / **⇧C** (cycle the colour). A wire that shares its signal with others offers "All N wires
  of this signal". One change is one undo step.
- A name is the net's name in Verilog (`addr[3:0]` → `addr`); ports keep their own names.

### Board menu

Right-click (or press and hold) opens one white card with the same rows as the More menu: icon,
verb, shortcut hint on desktop (hidden on touch, where rows are 44 px). It shows only what applies
to what is under the pointer: parts (Rotate, Copy, Cut, Duplicate, Make chip, Delete), wires (tag
colours, Name wire, Delete) or the empty board (Add part, Note, Paste, Select all, Zoom to fit).
It opens with the keyboard on its first item (the current colour for a wire); arrows move, Esc closes.
- Switch = rounded toggle (green with white knob = 1). Button = push cap. Light = round bulb in its
  colour when 1, grey when 0, amber dashed rim when unconnected.
- Values appear as text only on inputs/outputs; everything else is opt-in ("Values" menu).

## 3D / 2.5D

The same board lifted into space, never a different design: paper slab, white gate blocks with the
same silhouettes on top, green/grey cables, real bulbs that light, toggles that flip. Soft daylight.

## Chrome layout (every editor screen)

- Top bar (56 px, white, hairline bottom): back/home at left with the circuit or level name;
  centre empty; right: simulation group (when relevant) and one "More" (⋯) menu.
- Bottom centre: the parts bar (Shapez-style): large tiles with icon + name + number key 1–9,
  "All parts" opens the searchable catalog.
- Contextual inspector: a white card that appears next to the selection, only when something is
  selected, and closes on Esc / click away.
- A level shows **one goal card** top-left: number, title, one sentence goal, progress dots,
  and Hint / Truth table as small secondary buttons. Success replaces it with one "Next" button.

## Copy

Sentence case. Verb-first buttons, 1–3 words. No jargon in primary UI ("propagation", "net",
"port", "observed"): use "signal", "wire", "pin", "value". One term per concept:
Part (not component), Pin (not port), Wire, Chip (a part you made), Light, Switch, Puzzle map,
Course, Workshop, Free build. Every string goes through the locale helpers (en, pt, fr, hi,
zh-TW, zh-CN) — add translations for all six.

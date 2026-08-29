# Board Foundry — optional physical endgame

**Status:** Architecture locked as **optional specialization**, not the next mandatory chapter.  
**Authority:** Does not supersede `IMPLEMENTATION_MANIFEST.yaml` digital milestones. Digital excellence (Signal Foundry) remains the release gate.

## Boundary (non-negotiable)

| Product             | Teaches                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| **Signal Foundry**  | What the machine should compute and how its internal logic is organized       |
| **Hardware Bridge** | How that machine meets pins, clocks, voltage, and FPGA/SoC fabric             |
| **Board Foundry**   | How computation becomes a physical product (power, connectors, manufacturing) |

**Bad progression:** finish CPU → suddenly resistors, stack-ups, Gerbers.  
**Good progression:** the player’s own RISC-V + display already run on a (real or simulated) FPGA board; the board campaign starts from _that_ desire.

```text
digital logic → RISC-V → FPGA/SoC → package & pins → physical board → product
```

PCB is a **zoom-out** of the same organism (Spore / Parabox), not a second unrelated game.

## Product family

1. **Signal Foundry** — gates, Living Device, RISC-V, SoC (shipping spine).
2. **Hardware Bridge** — FPGA deploy, pin planning, clocks, I/O voltage domains, external LEDs/buttons/display.
3. **Board Foundry** — game-like placement/routing of the player’s machine as a carrier board.
4. **PCB Studio** — professional depth via **KiCad interoperability first**, native editor only if needed later.

## Three layers of PCB capability

### Layer 1 — Board Assembly Game (first expansion)

Validated modules: FPGA, regulator, clock, RAM, USB, display connector.  
Controller-friendly magnetic placement, zone suggestions, simplified DRC.  
Learns: packages, power domains, two- vs four-layer cost, basic rules.

### Layer 2 — Board Foundry

Footprints, layers, vias, pours, diff pairs, length rules, BOM, fab outputs.  
Mouse/keyboard-first; controller for browse/coarse place.

### Layer 3 — Professional PCB Studio

Prefer: export netlist + identities → KiCad → import checks → Gerber/BOM/PnP/STEP.  
Do **not** attempt a full KiCad competitor before Signal Foundry’s digital loop is excellent.

## Campaign boards (from the player’s creations)

| #   | Board                      | Learns                                  |
| --- | -------------------------- | --------------------------------------- |
| 1   | Light badge                | Power, polarity, footprints, outline    |
| 2   | Music sequencer            | Mixed regions, decoupling, grounding    |
| 3   | Pocket console (player RV) | Pin count, buses, power tree, area/cost |
| 4   | Custom FPGA carrier        | Config, JTAG, sequencing, external mem  |
| 5   | High-performance           | Diff pairs, length match, stack-up      |
| 6   | Safety / industrial        | Temp, redundancy, ECC, mechanical       |

First serious prototype target:

> **Carrier board for the player’s FPGA RISC-V console** — package/pins, power, clock, RAM, display, controls, 2–4 layers, real DRC, 3D reveal, KiCad export.

## Cross-layer continuity (killer feature)

Clicking a processor pin must still reach:

- logical port → HDL → PCB net/trace → connector/peripheral → live transactions.

Digital design and PCB **constrain each other** (pin count, memory distance, power delivery, BOM cost) — authentic co-design, not a minigame.

## Simulation honesty

| Fidelity        | Use                                                       |
| --------------- | --------------------------------------------------------- |
| Guided rules    | Intro campaign: widths, clearances, simple current/timing |
| Circuit (SPICE) | Power / simple analog sections                            |
| Advanced SI/PI  | Specialist path only — never fake full EM in intro        |

## Controller boundary

Board Assembly: controller-native.  
Full layout: controller-accessible, desktop-optimized. Same split as Signal Foundry studio vs game modes.

## When it appears

Not on a wall-clock hour mark — after a **meaningful programmable system** exists.

```text
0–15h   logic, state, arithmetic, displays, pipelines
15–35h  RISC-V programming + processor construction
35–50h  caches, DMA, full digital system
50h+    FPGA deployment (Hardware Bridge) + Board Foundry
later   ASIC / advanced PCB / enclosure / field reliability
```

Graphics specialists may ignore it. University digital courses may stop before it. Makers may spend another hundred hours. That is correct for a specialization.

## Non-goals (now)

- Mandatory PCB chapter before Steam digital quality bar
- Full schematic/footprint library parity with KiCad/Altium
- Pretending colored traces are full electromagnetic truth
- Delaying Living Device / MIT digital spine for Board Foundry polish

## Success metric

> “I began with one gate. Now I am holding the computer.”

Only valid if the digital path already taught MIT-level organization of computation **and** the board campaign never erases the player’s machine.

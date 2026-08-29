# Goal: Multi-resolution implementation depth

**Status:** Active product goal (in progress)  
**North star:** Nothing is merely drawn. Everything can run, be opened, explained, tested, replaced.

## Principle

**Detail is a property of a component, not a separate game mode.**

```
Behavior / code / truth table
        ↓ elaborate
Boolean network (AND/OR/NOT/…)
        ↓ map
Gate library (NAND/NOR/…)
        ↓ push
CMOS networks (nMOS/pMOS)
        ↓ (later)
Timing / delay / energy
```

CMOS is the **inner world of a part** (open the chip), not a fork of the product.

## Honest elaboration modes

1. **Native structured** — user-drawn gates; openable cell guts.
2. **Generated structure** — code/expression elaborates to gates (bounded).
3. **Behavioral black box** — no fake CMOS when structure is unknown.

## Levels

| Level     | UI    | Meaning             |
| --------- | ----- | ------------------- |
| Interface | I/O   | Ports + contract    |
| Boolean   | Bool  | Expression / TT     |
| Logic     | Gates | Gate net            |
| Devices   | CMOS  | Pull-up / pull-down |
| Timed     | τ     | Later               |

## Build slices

| Slice                   | Scope                                           | Exit                     |
| ----------------------- | ----------------------------------------------- | ------------------------ |
| **A** Abstraction spine | `ImplementationLevel`, depth chip, openable INV | Open NOT → CMOS forge    |
| **B** Cell library      | NAND2/NOR2, checks, static prompts              | Blueprint CMOS items     |
| **C** Elaborate         | expr/TT/code → gates → push CMOS                | Code line elaborates     |
| **D** Gate 1 breadth    | Voltage, FSM, boss capsules                     | Quest unlocks after path |
| **E** Readiness         | Practice generators + held-out form             | Internal bank exists     |

## Optional later zoom (Board Foundry)

Physical PCB / FPGA carrier design is an **optional endgame** after a programmable system exists.
See `docs/BOARD_FOUNDRY_ENDGAME.md`. It must not fork the product into a second mandatory game
or delay CMOS→gate→core depth.

## Non-goals (for now)

- Separate CMOS app/game
- Full SPICE
- Arbitrary HDL → editable transistor art
- Quiz 2/3 content before held-out Quiz 1 proof

## Validation tie-in

Depth must feed **static transfer** (Blueprint Desk / held-out items). Spectacle without paper competence is failure.

## MIT language

Internal readiness alignment only — not MIT credit or endorsement.

## Progress log

- Auto-wire on elaborate place + Minispec area/delay estimates
- SVG CMOS network canvas + FET list editor
- Scaffold assist (`data-scaffold`, sim/liveValues gating)
- `/quiz?mode=practice|heldout` route + home links
- Gate1 boss board seed when capsule selected on empty sheet

- Timed `JsEngine.settleTimed` + gate `delayPs`
- Voltage Gatehouse living panel + `voltageSandbox.ts`
- Elaborate → place on board; Minispec subset → gates
- CMOS FET list editor; double-click gate opens Devices
- Practice + held-out quiz UI in Quest (`AssessmentPanel`)
- Gate1 capsules unlocked after certification
- Unit tests: foundry 12, simulator 13, catalog 2

## Poly Bridge loop (construction game)

- **Build** parts on canvas (or auto-place from Bool/Minispec)
- **Budget strip**: Parts · Gates · Nets · Area · τ — shows `/limit` when capsule defines `budget`
- **Test structure**: truth table + budget enforcement (`budgetFail` if works but over limit)
- **Clear**: “Bridge holds” toast + stress flash
- **Fail**: “Bridge collapses” / “Over budget” toast + collapse flash
- Capsule budgets on First light, AND, half-add, code-and
- Timed path (τ rail) + scaffold banner

## Debug kit v1 (Shapez / Factorio instruments)

Loadless instruments — never count toward Poly Bridge budget:
LED, Probe, Hex digit, 7-segment, Bit bar, Scope, Assert lamp, Label plate.

- Palette **Debug kit**
- Rail **01** = Show values (alt-mode)
- Collapse toast: first failing row / inputs / bad outputs

## Spatial multi-layer floors (3D-ready)

Layers are not folders — each floor has id, name, visibility, color, and **z elevation** (`LAYER_Z_SPACING=100`).
Components/wires store `layerId`. `worldPoint3(x,y,layerId)` returns `{x,y,z}` for a future 3D camera.
2D canvas: active floor solid, others ghosted; vias span floors.

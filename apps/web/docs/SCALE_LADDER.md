# Scale ladder — Spore / Patrick’s Parabox for machines

**North star:** One continuous organism. You start inside the atom (CMOS) and grow outward until the machine is a city (clusters / supercomputers). Every larger thing is made of smaller things you can still open.

This is **not** a mode switch. It is **scale** — the same product, zoomed.

## Inspiration

| Game                  | What we steal                                                   |
| --------------------- | --------------------------------------------------------------- |
| **Spore**             | Creature → tribe → civilization growth; same DNA at every scale |
| **Patrick’s Parabox** | Boxes inside boxes; recursive structure is the puzzle           |
| **Factorio / Shapez** | Efficiency is visible; bottlenecks are the game                 |
| **Poly Bridge**       | Build → load test → budget; structure must hold                 |

## The ladder (rungs)

| #   | Rung            | Player fantasy                  | Efficiency currency          | Honest depth today            |
| --- | --------------- | ------------------------------- | ---------------------------- | ----------------------------- |
| 0   | **Device**      | Open the FET / CMOS cell        | Area, delay, static legality | Gate 1 CMOS forge, voltage    |
| 1   | **Gate**        | Boolean fabric, truth, wires    | Gate count, critical path τ  | Living missions, Minispec     |
| 2   | **Block**       | ALU, regfile, FSM, memory tile  | Area/delay/energy budgets    | Half-add, code blocks, FSM    |
| 3   | **Core**        | Single-cycle → pipelined CPU    | CPI, hazards, IPC proxy      | RISC-V / ARM / LC-3 factories |
| 4   | **SoC**         | Bus, MMIO, timers, display      | Bandwidth, latency           | Pocket modules (partial)      |
| 5   | **Accelerator** | Simple GPU / SIMD slice         | Throughput, occupancy        | Research stubs only           |
| 6   | **Machine**     | Multi-core, cache hierarchy     | Miss rate, interconnect      | Future                        |
| 7   | **Cluster**     | Supercomputer / datacenter rack | Joule/op, network diameter   | Future (black-box honest)     |

Rules:

1. **Every rung can run** — no pure posters.
2. **Openable** — larger blocks drill into smaller ones (Parabox).
3. **Borrowed → owned** — start with working reference modules; replace when ready (`ownership.ts`).
4. **Efficiency is first-class** — Poly Bridge budgets scale up (gates → area/τ → CPI → bandwidth → J/op).
5. **Honest black boxes** when structure is unknown — never fake transistor guts for a GPU SM.

## Growth loop (every rung)

```
Desire in the world
  → Build / borrow a module
  → Instrument & watch (debug kit)
  → Stress test (truth / program / load)
  → Budget / efficiency score
  → Own it (authorship ladder)
  → Nest it inside the next scale
```

## Campaign shape

1. **Signal Foundry (Gate 1)** — Device + Gate + early Block
2. **Architecture paths** — Core rung, ISA choice (RISC-V / ARM / LC-3 / …)
3. **Pocket computer** — SoC rung; display, timer, memory as modules you own
4. **Accelerators** — optional GPU/SIMD side quests after a solid core
5. **Machine / Cluster** — late game; mostly composition + metrics, not SPICE

CMOS is **not abandoned**. It returns as:

- occasional **deep dives** (open a cell under load),
- **efficiency challenges** (“same function, fewer FETs / lower τ”),
- **transfer tests** (static Blueprint when tools are frozen).

## Mapping to code (today)

| Concern                      | Module                                    |
| ---------------------------- | ----------------------------------------- |
| Gate 1 skills / capsules     | `foundryCurriculum.ts`                    |
| Ownership borrowed→optimized | `ownership.ts`                            |
| Research unlock graph        | `researchTree.ts`, `researchTreeMulti.ts` |
| ISA paths                    | `campaignPaths.ts`, `isaLab.ts`           |
| CPU factories                | `cpuFactories.ts`, `cpuFactoriesMulti.ts` |
| Depth open CMOS              | `implementationDepth.ts`                  |
| Construction budgets         | `missions.ts` measureConstructionCost     |
| **Scale rungs (spine)**      | `scaleLadder.ts`                          |

## Non-goals

- Full SPICE / foundry PDK
- Cycle-accurate modern OoO x86 or real CUDA
- Replacing Gate 1 with a CPU on day one
- Fake “supercomputer” that isn’t composed of owned modules

## Success metric

A player can point at a light on the pocket computer and, without leaving the product, drill:

**pixel contract → bus → core → pipeline stage → ALU bit → gate → CMOS**

…and every step either **runs** or is an **honest black box** with a path to ownership.

## Implemented vertical slices (live)

- **Code → circuit** — `codeToCircuit.ts` + Design “Code → circuit”; half-adder multi-line; black-box C-CODE fallback
- **Block nest** — 1-bit ALU (Sum/Carry) placeable; owned via `alu_bit`
- **Core** — RV32I single-cycle / pipe factories with real catalog parts; **CPI HUD**
- **SoC pocket** — Layers panel module compose; ownership unlocks on capsules

## Optional outward rungs (not mandatory campaign)

After **SoC / pocket computer** is owned, the product may zoom further **without** forcing a second game:

| #   | Rung              | Player fantasy               | Notes                    |
| --- | ----------------- | ---------------------------- | ------------------------ |
| 8   | **Package**       | Pins, balls, voltage domains | Hardware Bridge          |
| 9   | **FPGA board**    | Dev board → custom carrier   | Bridge before PCB        |
| 10  | **PCB / product** | Power, connectors, fab       | Board Foundry (optional) |

**Rule:** Board Foundry is a **specialization endgame**, not the next required chapter after Gate-1.  
Full architecture: [`docs/BOARD_FOUNDRY_ENDGAME.md`](../../docs/BOARD_FOUNDRY_ENDGAME.md).

Digital ladder rungs 0–7 remain the Steam / MIT teaching spine. PCB must not delay Living Device excellence.

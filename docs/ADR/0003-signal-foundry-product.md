# ADR 0003 — Signal Foundry product lock

## Status

Superseded in part by [ADR 0004](./0004-one-core-three-experiences.md) (2026-09-03). The one-workbench, Living Device, Demand Dial, Make Chip, RISC-V, and one-simulator principles remain; the Signal Foundry name lock and certification-first presentation do not.

## Context

The monorepo shipped as “Circuit Studio” with teaching labels “Signal Foundry” / “Circuit Foundry.” That split diluted the product. The locked fantasy is a zen factory game **and** a serious digital-systems studio sharing one exact circuit model.

## Decision

### Product name

**Signal Foundry** is the sole player-facing product name (EN + pt-BR brand string).

- Package/npm scopes may remain `@signal-foundry/*` until a mechanical rename pass.
- “Circuit Studio” is retired from UI, store copy, and Steam chrome.
- “Circuit Foundry” is retired as a separate brand; readiness/exam chrome uses Signal Foundry.

### Fantasy and loop

> Players shape live information flows, seal working circuits into reusable chips, stamp those chips at scale, and raise real demand until architecture must evolve from gates to RISC‑V computers and SoCs.

Central loop:

**Build → watch → increase demand → expose a bottleneck → redesign → seal into a chip → reuse at larger scale.**

### Non-goals (explicit)

Not Logisim-with-achievements, not a Turing Complete clone, not electronics repair, not Factorio with gates on belts, not a course skin, not a fake process-node +20% tech tree.

### Architecture pillars (locked)

1. **One recursive workbench** — hierarchy is the world; no planets until the board is excellent.
2. **Living Device + Demand Dial** — visible display/audio/workload demand creates throughput pressure.
3. **Make Chip** — fold/verify/reuse is the automation system (blueprints of this genre).
4. **Data Rail** (later) — packetized DMA/bus/NoC after point-to-point wiring hurts.
5. **RISC‑V canonical** — real ISA path; no fictional primary ISA.
6. **Academy optional** — playful factory is default; closed-tool mastery is a separate rigorous route.
7. **One simulator truth** — play, waveforms, HDL, exams, and FPGA share one model.

### Prototype priority

**Display Foundry** slice before CPU/GPU/foundry nodes:

- Live board, signal feedback, Make Chip, Demand Dial, bridges/tunnels, short time strip.
- Contracts that grow an 8×8 (then 16×16) display without dropping refresh.

### Brand copy law

- Steam stranger chrome and first-hour CTAs say **Signal Foundry**.
- Teaching spine may still say Gate 1 / MIT-aligned readiness with the usual non-endorsement disclaimer.
- Make Chip language preferred over “fold module” in player chrome (implementation may keep `foldModule` symbol).

## Consequences

- i18n `home.brand` / `app.brand` → Signal Foundry.
- Store pages, README, Electron productName, and brand contracts update.
- Demand Dial + Living Device surfaces land as vertical hooks; full Display Foundry content follows.
- Package rename is deferred (non-blocking).

## Supersedes

Informal dual-brand guidance in earlier foundry i18n contracts that kept “Circuit Studio” as the stable Steam brand.

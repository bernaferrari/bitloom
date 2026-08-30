# Plan 004: Prove editor ease and factory engagement

> **Executor instructions**: This plan requires human sessions. Do not replace
> them with source contracts, agent walkthroughs or team-member intuition. Do
> not introduce streaks, timers, scarcity or other dark-pattern engagement.

## Status

- **Evidence state**: editor protocol and factory measurement helpers are implemented; complete player-loop runtime reachability is not evidenced; deterministic helper tests are not a player behavior gate; no human validation.
- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Depends on**: Plans 001 and 002
- **Category**: direction, UX, game design
- **Planned at**: commit `16f42a19`, 2026-08-21

## Why this matters

The editor has Figma-like mechanics and the product has a Factorio-inspired
Make Chip/stamp/demand loop, but neither comparative claim is validated. Current
screenshots show a coherent desktop canvas, while the 800x1280 layout collapses
the primary tool dock into a sparse vertical icon column with weak discoverability.
The factory logic mostly enforces authored gate/module/area budgets; engagement
needs to arise from simulated bottlenecks and expressive redesign decisions.

## Current state

- `apps/web/e2e/` has 36 specs covering placement, wiring, selection, alignment,
  keyboard work, buses, hierarchy, collaboration and scale.
- Existing four-viewport snapshots are the visual regression baseline.
- `apps/web/src/lib/foundryFloor.ts:179-233` derives factory/readiness scores;
  later wall checks require chip counts, flat-gate caps and area budgets.
- `foundryFloor.ts:923-1061` contains real stamp-row and wiring helpers. Build on
  these mechanics instead of adding a disconnected economy.

## Scope

**In scope**:

- Studio interaction/chrome, first-run flow and accessibility
- One 60-90 minute factory vertical slice using existing simulation and hierarchy
- Anonymous local task telemetry with explicit consent and export/delete controls
- Study protocol, raw observations and analysis in `docs/release-evidence/`

**Out of scope**:

- More curriculum topics or a larger campaign
- Social pressure, daily rewards, loot boxes, artificial waiting or scarcity
- A broad visual redesign before task evidence identifies problems

## Steps

### Step 1: Define comparative editor tasks

Specify 10 tasks: create/invert a signal, wire and reroute, multi-select/align,
duplicate, make a subcircuit, build an 8-bit bus, inspect a waveform, diagnose
contention, import a `.circ`, and export HDL. Record completion time, errors,
help requests, undo count, abandonment and System Usability Scale. Use equivalent
tasks in Signal Foundry and Logisim; use Figma only for shared manipulation
patterns such as selection, alignment, duplicate and hierarchy navigation.

**Verify**: protocol, consent, counterbalancing and scoring rubric are reviewed
before recruitment.

### Step 2: Run baseline sessions

Recruit at least 5 novice learners and 5 experienced circuit-tool users who did
not build the product. Counterbalance tool order. Capture raw task events and
observer notes without collecting circuit content by default.

**Verify**: all sessions have complete anonymized rows; exclusions are explained.

### Step 3: Build one emergent factory slice

Choose one repeated-structure product that progresses from a working circuit to
a sealed chip, stamped parallel capacity, a real throughput bottleneck, a debug
event and a redesign. Demand and throughput must be calculated from simulation
events and topology, not only completion flags. Offer at least two viable
architectures with visible tradeoffs.

**Verify**: deterministic game-state tests plus browser playthrough prove both
strategies, failure/recovery and save/reload.

### Step 4: Fix observed friction and rerun

Rank observations by frequency and severity. Fix the top five task blockers,
including narrow-screen discoverability if reproduced. Repeat with 10 fresh
participants and compare confidence intervals, not anecdotes.

**Verify**: median common editor-task time is <=1.25x the faster comparator,
task success >=90%, catastrophic errors 0, novice SUS >=80; factory slice median
voluntary continuation after the required goal >=20 minutes and >=70% choose to
perform at least one optional redesign. Treat these as targets, not guaranteed
outcomes.

## Done criteria

- [ ] 20 total external participants across baseline and rerun. Protocol is filed; no sessions run.
- [ ] Raw anonymized task evidence and analysis are filed.
- [ ] The editor meets or honestly reports misses against task targets. Misses: no human data.
- [ ] The factory completion loop is runtime-reachable end to end. The `factoryLiveBridge` and throughput helpers are tested, but the bridge is orphaned from a validated player completion path; do not check this claim until an integration playthrough is filed.
- [x] No engagement dark patterns were added.

## STOP conditions

- Recruitment uses only contributors or people already trained on the UI.
- Telemetry cannot be consented to, exported and deleted.
- The factory metric cannot be derived from canonical simulation state.

## Maintenance notes

Keep the task suite stable across releases. Add campaign breadth only after the
core slice demonstrates comprehension, recovery and voluntary iteration.

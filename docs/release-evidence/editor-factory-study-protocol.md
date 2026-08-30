# Editor ease and factory engagement protocol

Status: protocol locked for recruitment. No sessions have been run.
This file is not evidence.

For the complete preregistered editor, factory, educator, pilot, main-study,
ethics, anonymization, schema, and analysis kit, use
`external-validation-kit.md`. This legacy summary remains as a quick task
index; it does not authorize recruitment by itself.

## Consent

- Local-only telemetry (`studyTelemetry.ts`) records task ids, retries, hints, undo counts, and error codes.
- Circuit contents are not collected by default.
- Participants can export JSON and delete the local store (`exportJson` / `clear`).
- Sessions start only after written consent.

## Editor tasks (Signal Foundry vs Logisim; Figma only for shared manipulation)

1. Create and invert a signal
2. Wire and reroute
3. Multi-select and align
4. Duplicate
5. Make a subcircuit
6. Build an 8-bit bus
7. Inspect a waveform
8. Diagnose contention
9. Import a `.circ`
10. Export HDL

Scores: completion time, errors, help requests, undo count, abandonment, SUS.

Counterbalance tool order. Recruit 5 novices + 5 experienced users who did not build the product, then 10 fresh users after the top-five friction fixes.

## Factory vertical slice

Product: inverter chip.

1. Working inverter
2. Seal chip
3. Stamp parallel capacity **or** deepen reuse (both legal)
4. Throughput from simulation events (`factoryThroughput.ts`), not completion flags
5. Inject a debug/contention event
6. Redesign and compare architectures

Dark patterns are forbidden: no streaks, timers-as-scarcity, loot, or social pressure.

## Targets (not guaranteed outcomes)

- Median common editor-task time <= 1.25x the faster comparator
- Task success >= 90%, catastrophic errors 0, novice SUS >= 80
- After the required factory goal, median voluntary continuation >= 20 minutes
- > = 70% perform at least one optional redesign

# Signal Foundry Product Plan

This directory is the only active roadmap. The former multi-release
`001-production-convergence.md` plan was retired on 2026-08-21 because its
baselines and line counts had drifted and its nineteen milestones were too
broad for reliable execution.

## Current verdict

Signal Foundry is a strong pre-release engineering prototype, not yet a proven
replacement for Logisim, a Figma-easy editor, a Factorio-grade game, or an
MIT-class learning experience. Its automated breadth is substantially ahead of
its human evidence.

| Dimension                          | Score / 10 | Rank | Evidence                                                                                                                                                                                                                                         | Main constraint                                                                                                       |
| ---------------------------------- | ---------: | ---: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Type safety and package boundaries |        8.2 |    1 | `pnpm typecheck` passes across 15 projects                                                                                                                                                                                                       | Editor mutation boundary currently regressed                                                                          |
| Automated test breadth             |        8.0 |    2 | 1,850 web test files, 52 rendered tests, 36 browser specs, 18,566 `expect` calls                                                                                                                                                                 | Full web run is slow; current lint is red                                                                             |
| Performance engineering            |        7.8 |    3 | 10k-component and workload-shape browser/benchmark gates exist                                                                                                                                                                                   | Needs release-hardware evidence                                                                                       |
| Simulation architecture            |        8.3 |    4 | WASM/Rust serves ALL production paths incl. explain(); JS demoted to fallback + test oracle; 41-fixture cross-engine differential; 45-row matrix with golden corpus                                                                              | Reference-CLI comparison absent; unsupported majority still classified-only                                           |
| Security posture                   |        7.8 |    5 | Bounded XML parser, XXE rejection, CI audit and secret scan; frame-ancestors moved to proper HTTP header; production audit is clean                                                                                                              | Deployment and desktop signing remain                                                                                 |
| Accessibility engineering          |        7.7 |    6 | Axe, keyboard, touch, forced-colors and zoom tests; live-region dedupe, icon-button labels, focus-return shipped with rendered coverage                                                                                                          | No filed VoiceOver/NVDA usability evidence                                                                            |
| Visual craft                       |        7.8 |    7 | Coherent canvas shell; token-based board backdrop; narrow-screen labeled tool chips; symbol differentiation (output bubbles, clock triangles, distinct I/O shapes, latch dashed outline) with renderer tests                                     | Expert-review evidence still open                                                                                     |
| Editor workflow                    |        7.4 |    8 | Selection, buses, hierarchy, undo, palette, command menu, keyboard E2E; scripted 10-task timing harness (task-benchmark.spec) lands per-task ms to test-results/task-bench.json                                                                  | Harness timings not yet compared against Logisim/Figma experts; local e2e runner remains racy (CI authoritative)      |
| Educational breadth                |        7.4 |    9 | Misconception-repair grading + SM-2-lite retrieval scheduling wired into AssessmentResultNext (next-review display) with deterministic tests                                                                                                     | Breadth is not efficacy; no learner study                                                                             |
| Collaboration                      |        7.6 |   10 | Yjs, IndexedDB, multi-tab, Redis tests; COLLAB_AUTH_MODE=noop\|oidc; backupDrill --out artifact + docker-compose + ops runbook + drill test                                                                                                      | No production deployment evidence yet                                                                                 |
| Logisim interoperability           |        8.5 |   11 | 45-fixture classified matrix; Splitter, Bit Extender, ROM, RAM, Counter, Shift Register, JK FF, SR FF, Button, Hex Digit all promoted to engine support w/ X-rules; cross-engine differential; import-edit-export-import e2e; fail-closed export | PLA, Transmission Gate, and opaque payload still classified-only (documented, by design); no reference-CLI comparison |
| Maintainability                    |        7.6 |   12 | Architecture ratchets; App 9k→3,788 lines (ceiling 4151 kept); View 1,654→786 via section owners + dialog/panel sections; content JSON ≤1k all green                                                                                             | Further App/View slimming continues; content JSON bulk remains                                                        |
| Factory/game depth                 |        7.5 |   13 | Five emergent slices (wide/deep, contention+reroute, starvation+buffered, delay-scaling flip, demand-pressure per-output); bottleneck-on-fail coach; per-mission DemandProfile goals; save/reload round-trip                                     | Voluntary-continuation evidence is human-gated                                                                        |
| Release readiness                  |        5.9 |   14 | Env-gated signing/notarization plumbing, release policy pass (247 hashed files), CI parity, honest Steam gap list                                                                                                                                | AppID 0, no certs, stranger/Deck studies human-gated                                                                  |
| External product evidence          |        3.4 |   15 | Consent-gated study telemetry module (task timings, export/delete APIs) + task-benchmark harness ready for participant sessions; honest templates filed                                                                                          | Zero completed studies — running them is human-gated and remains the overall ceiling                                  |

The conservative overall score is **7.9/10**. This is deliberately not an
average of feature count. Release-critical confidence is limited by the lowest
validated product outcomes.

## Benchmark verdicts

| Claim                             | Current score | Verdict                                                                                                                                      |
| --------------------------------- | ------------: | -------------------------------------------------------------------------------------------------------------------------------------------- |
| As capable as Logisim             |        6.3/10 | No. The architecture is promising, but component/interchange/equivalence breadth is not yet comparable.                                      |
| As easy as Figma                  |        6.0/10 | No. The interaction vocabulary is broad, but has not met time-on-task/error benchmarks and narrow-screen chrome is weak.                     |
| As addictive as Factorio          |        4.7/10 | No evidence. The loop exists, but authored mission walls dominate over emergent throughput optimization.                                     |
| As smart as an MIT circuits class |        6.8/10 | Broad and ambitious, but not equivalent. Closed-tool transfer, misconception repair and retained learning need independent learner evidence. |

## Execution order

| Plan                                          | Priority | Depends on | Status      | Outcome                                                    |
| --------------------------------------------- | -------- | ---------- | ----------- | ---------------------------------------------------------- |
| [001](./001-restore-green-baseline.md)        | P0       | none       | IN PROGRESS | Typed canvas commands + `check:pr`; e2e unverified locally |
| [002](./002-consolidate-product-kernel.md)    | P0       | 001        | IN PROGRESS | View + content JSON done; App still 4,150                  |
| [003](./003-prove-logisim-parity.md)          | P1       | 001, 002   | IN PROGRESS | Corpus matrix in flight                                    |
| [004](./004-prove-editor-and-factory-loop.md) | P1       | 001, 002   | IN PROGRESS | Protocol + throughput slice; no human sessions             |
| [005](./005-prove-learning-outcomes.md)       | P1       | 003, 004   | IN PROGRESS | Instruments + claim matrix; no learner study               |

```text
001 -> 002 -> 003 --\
                 +--> 005
           004 --/
```

## Operating rules

1. Freeze new curriculum topics and new game systems until Plans 001 and 002
   are complete. Existing defects and localization fixes remain allowed.
2. Do not increase a score from source lines, test counts, or content counts.
   Raise it only with a passing behavioral gate or filed human study evidence.
3. Do not market parity with Logisim, Figma, Factorio, or MIT. Report measured
   task results and supported subsets instead.
4. Keep each implementation PR scoped to one plan step and keep `pnpm lint`,
   `pnpm typecheck`, relevant tests, and `git diff --check` green.
5. Human evidence files must record protocol, sample, raw observations,
   exclusions and analysis. A checklist without sessions is not evidence.

## Considered and rejected

- **More curriculum breadth now**: rejected. The repository already contains
  more content than it can validate or maintain credibly.
- **Full Logisim feature cloning**: rejected. Prioritize observed project
  corpora and exact common workflows; fail visibly outside the supported set.
- **Engagement dark patterns**: rejected. Retention should come from expressive
  systems, mastery and useful iteration, not streaks, scarcity or waiting.
- **A second rewrite**: rejected. Preserve the Rust/TypeScript/Yjs architecture
  and tighten ownership around it.

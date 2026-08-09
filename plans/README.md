# Signal Foundry Rebuild Program

Generated on 2026-08-09 from commit `cea6c168`. The target is an independently
verifiable 8.5/10 product, not a score based on feature count or source-text
contracts. Execute in order unless the dependency graph says otherwise.

## Non-negotiable release gates

- A clean checkout installs, typechecks, tests, builds, and launches from one CI command.
- Primary student and engineering workflows have rendered interaction tests.
- The editor is visually verified at desktop, laptop, tablet, and Steam Deck sizes.
- One documented simulator contract drives play, tests, explanations, and HDL exports.
- Professional claims are backed by interoperability and differential fixtures.
- Collaboration claims distinguish local multi-tab sync from authenticated remote rooms.
- Accessibility meets WCAG 2.2 AA for application chrome and provides a non-canvas object view.
- No milestone is marked done from regex/source-presence tests alone.

## Execution order and status

| Plan | Title | Priority | Effort | Depends on | Status |
|---|---|---|---|---|---|
| 001 | Upgrade dependencies and restore a trustworthy green baseline | P0 | M | - | IN PROGRESS |
| 002 | Replace source contracts with behavioral quality gates | P0 | L | 001 | TODO |
| 003 | Extract a maintainable editor kernel | P0 | L | 001, 002 | TODO |
| 004 | Establish one simulation and HDL truth | P0 | L | 001, 002 | TODO |
| 005 | Rebuild the editor experience to a Figma-level interaction bar | P1 | L | 003, 004 | TODO |
| 006 | Add production-grade collaboration | P1 | L | 003, 005 | TODO |
| 007 | Add professional engineering workflows and scale gates | P1 | L | 004, 005 | TODO |
| 008 | Validate student usability and enforce honest release scoring | P1 | L | 002, 005, 007 | TODO |

Status values: `TODO`, `IN PROGRESS`, `DONE`, `BLOCKED`, `REJECTED`.

## Dependency notes

- Per the owner's explicit 2026-08-09 override, plan 001 starts with a full latest workspace
  dependency upgrade. The executor must preserve the pre-upgrade failure record, then distinguish
  dependency migration failures from pre-existing failures while repairing the baseline.
- 002 precedes structural and visual work so later plans cannot pass on source-text assertions.
- 003 and 004 may proceed in parallel after 002, but both must land before the editor redesign.
- 006 follows the local editor model; remote collaboration must not stabilize a changing schema.
- 008 is the acceptance gate. The project reaches 8.5 only through measured workflows, not
  by adding more curriculum, store copy, or checklist assertions.

## Score rubric

Each category is scored 0-10 with recorded evidence. Overall score is the lowest of
Reliability, Student usability, Editor craft, Simulation correctness, Professional utility,
Accessibility, and Collaboration honesty. An 8.5 overall therefore requires every category
to score at least 8.5; strengths cannot average away a release blocker.

## Findings considered and rejected

- Full rewrite: rejected. The package boundaries, Yjs document model, retained canvas renderer,
  project codec, and simulator tests are useful assets. Replace subsystems behind contracts.
- `pnpm upgrade --latest` as the first step: rejected. It obscures the current baseline failures.
- More curriculum breadth before editor validation: rejected until plan 008 proves the first-hour flow.

# Score Machine product review

Source review and final local verification: 4 October 2026.

The Score Machine is now a coherent, cumulative construction: the player builds memory, gives it a visible result, then adds useful controls to the same design. This is a meaningful playable slice. It does not establish sustained enjoyment, independent learning transfer, retention, or a reason for existing Turing Complete players to switch.

## What the current slice delivers

| Build | Player work | Authored evidence |
| --- | --- | --- |
| Counter | Build a 4-bit counter that advances on rising edges, then use Make Chip to package it as a reusable chip. | Completion requires at least one reusable chip instance as well as the full 33-sample sequence: initial zero, every value through 15, wrap to zero, and falling-edge holds. |
| Display | Connect the player's counter outputs to the actual hex display inputs. | The same sequence measures both Q3–Q0 and the display inputs H3–H0; a correct counter with missing or swapped display connections is insufficient. |
| Controls | Extend the player's displayed score with EN and synchronous RESET. | Pause retains a nonzero score; resume while CLK is already high cannot invent an edge; RESET acts on the next rising edge and wins while paused; subsequent counting checks every display bit and wrap. |

The descriptors and sequential vectors live in [`playScoreMachine.ts`](../../apps/web/src/lib/playScoreMachine.ts). The controls transition adds unwired EN/RESET inputs, leaving the solution to the player. The new challenge exercises actual behavior rather than accepting the presence of named components.

The counter's goal teaches Make Chip, but its reuse gate checks for a chip instance rather than proving that the whole counter was packaged. Behavioral completion and the packaging goal are distinct claims. See [`foundryFloor.ts`](../../apps/web/src/lib/foundryFloor.ts).

The sequential coach operates the actual circuit. Its score buttons toggle the unique inputs labeled EN and RESET, show their current values, and explain that reset takes effect on the next rising edge even while paused. Missing or ambiguous inputs do not toggle an arbitrary component. Manual clock steps drive the real CLK inputs and report the resulting outputs. While an edge is pending, coach controls, scalar input toggles, automatic clock toggles, and failed-vector replay are locked until the queued execution settles, so a later score control change cannot alter an edge already requested. See [`SequentialScoreControls.tsx`](../../apps/web/src/editor/SequentialScoreControls.tsx), [`sequentialScoreControlsModel.ts`](../../apps/web/src/editor/sequentialScoreControlsModel.ts), and [`studioFoundryWidthActions.ts`](../../apps/web/src/editor/studioFoundryWidthActions.ts).

Score trace instructions now describe the active construction in English and Portuguese: binary count and wrap, the hex display, or pause/reset behavior. They do not ask students to toggle a nonexistent D input or show register setup/hold evidence on these boards. Actual register lessons retain their measured timing guidance. See [`sequentialTraceCoach.ts`](../../apps/web/src/editor/sequentialTraceCoach.ts) and [`SequentialCoachTiming.tsx`](../../apps/web/src/editor/SequentialCoachTiming.tsx).

The lower build card uses the same Score Machine stage numbering and localized title as the journey header. Score checks also suppress inherited Ghost, Factory unlock, and legacy celebration notices rather than claiming unrelated rewards. Ordinary foundry projects retain their own progression. See [`StudioRecoveryPostBoss.tsx`](../../apps/web/src/editor/StudioRecoveryPostBoss.tsx) and [`studioBoardRescueOwner.ts`](../../apps/web/src/editor/studioBoardRescueOwner.ts).

Initial framing now uses the same unobscured canvas area as manual framing, including its offset. This keeps the actual CLK input clear of the persistent clock coach. The regression reads the saved component and projected pin, checks its surrounding hit area, and starts a real wire without calling Fit or changing motion preferences. See [`studioFitCircuit.ts`](../../apps/web/src/editor/studioFitCircuit.ts), [`visibleViewport.ts`](../../apps/web/src/editor/workspace/visibleViewport.ts), and [`score-machine-framing.spec.ts`](../../apps/web/e2e/score-machine-framing.spec.ts).

For Score Machine projects, the inherited Living Device demand and channel matrix sits under Details instead of preceding the current construction. It remains available as background context; it is not evidence that this three-stage score fulfills an unrelated workload. See [`StudioMissionPanelSection.tsx`](../../apps/web/src/editor/StudioMissionPanelSection.tsx) and [`MissionPreludeRail.tsx`](../../apps/web/src/editor/MissionPreludeRail.tsx).

Home retains the guided First light entry and adds a visible optional direct counter challenge. Direct entry sets the Score Machine and per-sheet mission metadata, without an intro campaign marker or completed checkpoints. A separate Continue machine journey selects the newest unfinished Play Score Machine project and its highest existing untested stage, even when a newer Studio project exists or the player last inspected an older sheet. Resuming preserves the circuits, checkpoint history, and save date; retry retains the selected action. See [`HomePage.tsx`](../../apps/web/src/pages/HomePage.tsx), [`HomeProjectLauncher.tsx`](../../apps/web/src/pages/HomeProjectLauncher.tsx), and [`HomeExperienceBoundary.tsx`](../../apps/web/src/pages/HomeExperienceBoundary.tsx).

Continuation reuses the player's construction. [`forkScoreMachineCircuit`](../../apps/web/src/editor/playScoreMachineProject.ts) deep-clones the reachable chip graph, remaps subcircuit references to independent definitions, and preserves wire endpoints and component metadata. Later edits therefore do not rewrite the earlier counter or display through a shared chip definition. Display and controls transitions reuse an existing destination on retry. The launcher checks the current live pass, flushes the workspace, rechecks the pass, and saves before selecting the destination. See [`playCounterDisplayProject.ts`](../../apps/web/src/editor/playCounterDisplayProject.ts) and [`playDirectionProject.ts`](../../apps/web/src/editor/playDirectionProject.ts).

Fresh project-owned chip definitions are usable before their Yjs documents have been written to IndexedDB. The library loader falls back to the durable project body when that document is absent or unavailable, making copied ports and simulation available on the first render. When a persisted Yjs document exists, its definition remains authoritative over an older project snapshot, including an intentionally emptied definition. Library refresh also retains newly sealed, still-referenced chip bodies when an older asynchronous refresh finishes later. These repairs support the real Make Chip → copied build → revisit loop. See [`studioCircuitLibraryActions.ts`](../../apps/web/src/editor/studioCircuitLibraryActions.ts) and [`circuitLibrary.ts`](../../apps/web/src/editor/workspace/circuitLibrary.ts).

## What the progress means

`playScoreCompleted` records the history of successful GUI checks. It is not a certificate that an edited board still works. [`scoreMachineCheckpoint.ts`](../../apps/web/src/editor/scoreMachineCheckpoint.ts) requires an editable Play project, a successful current check, and the matching per-sheet Score Machine stage before recording that history. A save failure reports that the checkpoint was not saved.

[`PlayMachineJourney.tsx`](../../apps/web/src/editor/PlayMachineJourney.tsx) distinguishes the active build, a currently passing active check, a previously tested build, a saved untested build, and a future build. Earlier saved sheets are reachable through the journey. Historical counts and “tested” labels must remain distinct from current validity after edits, reloads, imports, or further chip changes.

Choosing Keep exploring dismisses the completion review without removing the next step. The expandable journey keeps Continue: Give it a display or Continue: Take control available for a currently passing counter or display build. That action calls the existing launcher, with its save and post-flush recheck, rather than jumping directly to a future stage or granting completion. A historical checkpoint alone cannot expose Continue, and the final controls stage has no invented next lesson. See [`StudioExperienceChrome.tsx`](../../apps/web/src/editor/StudioExperienceChrome.tsx).

The wider keyboard regression exposed an Escape focus race: a deferred canvas focus callback could run after the next command had already focused the object tree. Escape now finishes returning focus synchronously. A browser regression holds the next animation frame, opens the object tree, advances that frame, and checks that the new destination retains focus. See [`studioKeyboardOwner.ts`](../../apps/web/src/editor/studioKeyboardOwner.ts) and [`keyboard-only-inverter.spec.ts`](../../apps/web/e2e/keyboard-only-inverter.spec.ts).

## Why the replacement goal remains distant

The developer's [official Turing Complete Steam page](https://store.steampowered.com/app/1444480/Turing_Complete/), verified on 4 October 2026, advertises more than 70 levels and more than 50 hours of play, with the qualification that prior familiarity changes the duration. It describes a puzzle progression from NAND gates through arithmetic and memory to CPUs, plus free construction using screens, timers, sound, keyboard input, and network components. Those are developer claims, not an independently measured benchmark.

Our three-build slice provides a clear local purpose. The source does not yet demonstrate a similarly sustained authored journey, player-created computer progression, or long-term creative loop. The much larger existing capsule catalog is useful raw material; its size does not prove that its challenges have the behavioral checks, continuity, difficulty progression, and discovery of this small arc.

Specific remaining gaps:

- **Sound remains a single PWM demonstration.** The `sf.pwm2` goal promises a free-running count compared with duty, but its three authored rows all also match a direct D1 output. They do not establish a period or a duty ratio. There is no equivalent cumulative sound-machine journey here. See [`signal-foundry-capsules.json`](../../apps/web/src/lib/content-data/signal-foundry-capsules.json), entry `sf.pwm2`.
- **Programmable remains a Core lab task.** The `sf.rv32i-sum` checker accepts `coreLabPassed("sum3")`, whose record is session-scoped and not tied to this saved machine. It proves a teaching-core program run, rather than construction and execution of the player's own CPU. See [`missions.ts`](../../apps/web/src/lib/missions.ts), `checkMission`, and [`coreLabGate.ts`](../../apps/web/src/lib/coreLabGate.ts). Sound and programmable completions now honestly stay on their task instead of falling into an unrelated certification lesson, but they still have no comparable next arc.
- **The visual journey ends after controls.** It supports experimentation, but has no authored match, opponent, finite production workload, or optimization challenge that gives the finished score a further purpose. In particular, this arc does not yet substantiate the Play promise of architectural scaling under demand. Finished journeys remain in Projects, but leave the dedicated unfinished-resume slot.
- **Creation and sharing remain editor operations.** Images, text summaries, editable circuit snapshots, and full backups exist. The quick circuit JSON serializer includes the active circuit's parts, wires, layers, and junctions; it does not bundle its reachable module definitions or a complete machine challenge. A full backup is the project-level fallback. There is no integrated Score Machine finish → runnable artifact → recipient remix → new challenge loop in the journey surfaces. See [`ShareCardQuick.tsx`](../../apps/web/src/editor/ShareCardQuick.tsx), [`studioExportMedia.ts`](../../apps/web/src/editor/studioExportMedia.ts), and [`PlayMachineJourney.tsx`](../../apps/web/src/editor/PlayMachineJourney.tsx).

These are product judgments grounded in the current source. No player migration study or human enjoyment result is available from this implementation.

## Next work, in priority order

1. **Give the completed Score Machine a playable job.** Add one bounded extension that uses its actual pause/reset controls in a visible scoring interaction. Then expose a measured workload and a choice whose engineering benefit the player can observe. Keep the current saved machine and checks; define the intended failure and success before adding another progression node.
2. **Prove the learning and pacing with people.** Observe first-time students and experienced circuit-game players starting, recovering from a failed design, finishing controls, and returning later. Measure where they need help, whether they can explain synchronous reset and clock gating, and whether they want to build again. Repair those failures before expanding the catalog.
3. **Turn a finished machine into a portable creative reward.** Bundle the reachable chip graph and a runnable task with an explicit history/current-check distinction. Make export, opening on a clean project, and remixing reliable through the existing project model. A working recipient experience is the acceptance condition; an image or copied summary alone is not that result.
4. **Build the next branch to the same standard.** For Sound, first test full periods at each duty and show an actual visible or audible consequence. For Programmable, bind program evidence to the saved artifact and grow a computer through working subsystems. Promote a branch only once it offers genuine consecutive constructions and trustworthy failure feedback.

## Verification

The final production source passed these scoped checks:

| Check | Result | Scope |
| --- | --- | --- |
| Models | 143 passed in 22 files | Behavioral vectors, checkpoint saving, preserved chip graphs, continuation guards, Home launch, real-clock ordering, library hydration, truthful HUD, and viewport framing. |
| Rendered UI | 86 passed in 16 files | Home entry/resume, journey and shell integration, mission rail, EN/RESET controls, pending-edge behavior, EN/PT coaching, and stage copy. |
| Production browser matrix | 52 passed, 35 explicitly skipped, 0 failed | 14 selected specs at 1440×900, 1024×768, and 800×1280. Viewport/workflow skips are not counted as passes. Reduced-motion boot and certification-editor cases were excluded from this matrix. |
| Production build | Passed existing budgets | Initial JavaScript 174 KiB gzip; core editor 228 KiB against its 300 KiB limit; CSS 44 KiB. Budget thresholds were not increased. Editor-only Score instructions and control labels remain in lazy code. |
| Full `pnpm lint` | Passed | Dependency audit, Oxlint, repository source/quality/bundle gates, and package/application typechecks. |
| Whitespace | Passed | `git diff --check`. |

The production matrix covers the full three-stage continuation once at desktop size, failed unwired and clock-gated designs, historical progress after a real native-file edit, live pause/reset behavior, preserved-sheet revisits and reload, dedicated Home resume despite newer Studio work, keyboard-only construction, direct touch wiring, persistence, theme, Classroom submission, and panel containment. Journey presentation and actual initial CLK visibility/direct wiring run at all three sizes.

The full Score construction proof imports test circuits through the visible native file chooser and operates the actual simulation and GUI checks. It is fixture-assisted correctness evidence, not evidence that a first-time person can solve the whole construction unaided. The existing visual Play regression separately exercises real display wiring and the full hexadecimal range. The keyboard focus regression first failed on the old deferred callback, then passed with the corrected ordering.

Final local logs: `.local/score-models-final-verified.log`, `.local/score-rendered-final-verified.log`, `.local/score-browser-final-verified.log`, `.local/score-build-final-verified.log`, and `.local/score-lint-final-verified.log`. Counts above come from one final run per suite; overlapping intermediate runs are not added.

Saved screenshots: [desktop journey](images/score-machine-journey-desktop.png), [landscape tablet journey](images/score-machine-journey-tablet-landscape.png), [portrait tablet journey](images/score-machine-journey-tablet-portrait.png), [initial desktop board](images/score-machine-initial-board-desktop.png), [initial landscape tablet board](images/score-machine-initial-board-tablet-landscape.png), [initial portrait tablet board](images/score-machine-initial-board-tablet-portrait.png), [live controls](images/score-machine-live-controls.png), and [tested journey](images/score-machine-complete.png).

Automated correctness evidence does not establish fun, retention, competitive parity, an award, or an overall product rating. Those remain unproved product goals.

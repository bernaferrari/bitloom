# Bitloom engineering and classroom review

Review of the working tree on 25 December 2026. The focus is the browser product in `apps/forge`, its classroom server and the path from a puzzle to an independently graded circuit. The legacy Solid app, Electron packaging and hosted deployment need separate release checks.

## Implementation follow-up

The [guided lab](computer-path.md) now carries the same chip definitions from a NAND inverter to a programmable four-bit computer. The [browser test](../../apps/forge/e2e/computer-path.spec.ts) wires the machine, revisits earlier work, runs the program, hands the file to a fresh instructor browser and verifies that a broken inverter affects every stage.

| Area | Implemented and checked | What still needs outside evidence |
| --- | --- | --- |
| Grading | [Shared signal checks](../../apps/forge/src/grading/signals.ts), first mismatches, versioned replay, private tests, credential replacement, retention settings and [school gateway setup](assessment.md) | Configure and test the institution’s proxy and decide who retains which records. The file store assumes one server process. |
| Learning | Nine linked circuits, predictions, wire tracing, flags, clock execution, editable ROM and offline teacher review | Have an independent instructor validate the [transfer tasks](../../apps/forge/scripts/pilot/field/README.md), then conduct the study with consent. |
| Advanced classes | The [forwarding lab](forwarding-instructor.md) uses the student’s ADD32 in a five-stage processor. [Browser tests](../../apps/forge/e2e/forwarding-lab.spec.ts) cover student-written fault tests, replay, feedback and an offline class of 200 synthetic submissions. | Have instructors independently score the same trace explanations, reconcile disagreements and pilot the time budget on managed devices. |
| Recovery | [IndexedDB revisions](../../apps/forge/src/state/projectStore.ts), draft source, migration, visible save acknowledgement, conflicting-tab recovery and [fresh-browser restoration](../../apps/forge/e2e/project-recovery.spec.ts) | Check managed browser policies and disk quotas on the target devices. |
| Architecture | Shared [wire operations](../../apps/forge/src/model/wireEdit.ts), keyboard connection by name, chip edits, [electrical revision cache](../../apps/forge/src/sim/electrics.ts), lazy [lab launchers](../../apps/forge/src/state/labRoutes.ts) and deferred puzzle UI. The simulator distinguishes repeated feedback from a work limit. | Repeat the [performance protocol](classroom-performance.md) on the slowest supported student machine. |
| Compatibility and access | [Logisim checks](logisim-verification.md) found 13 matches, 14 inconclusive files and 27 unsupported files out of 54. Chromium, Firefox and WebKit exercised the game. The first board also passed automated checks in both themes at a narrow viewport. Teaching and sharing have six language dictionaries. | Run additional faculty files, native-speaker reviews and human screen-reader, actual 200% browser zoom, real touch and Safari sessions. |

The 27 December production check measured 522 kB for the first gate, 585 kB for Home, 507 kB for Teach and 1,105 kB for the standalone half adder. These are compressed JavaScript and CSS totals using decimal units. Across nine paired moves on a flat CPU with 3,702 components and 7,352 wires, median scene construction CPU time fell from 73.9 to 55.8 ms. Elapsed time on this busy host fell from 346.5 to 266.4 ms. Large-board editing still needs work.

The review below records the original observations and rationale. Its descriptions of the pre-implementation product and payloads are historical.

## Original assessment

**Verdict — run a supervised, low-stakes teaching pilot.** The strongest feature is the continuity between an input, a wire, a waveform and a working computer. Students can inspect the implementation they built. The biggest remaining problem is that the product offers several ways to begin and leaves the student to connect those experiences. A second problem is that nearly identical circuits can encounter different grading, persistence and simulation rules as they move between modes.

I would pause new processor examples and additional renderers for one release. Use the time to make a student's first chip travel all the way from prediction to debugging to reuse, and make a teacher able to reproduce the result on a fresh machine.

## What to change next, in order

### 1. Make grades reproducible

[Shared challenges](../../apps/forge/src/state/share.ts), the [puzzle runner](../../apps/forge/src/game/runner.ts), the [classroom grader](../../apps/forge/src/classroom/gradeCore.ts) and the [headless grader](../../apps/forge/src/grading/grade.ts) each interpret some part of a test. The width bug fixed in this review is a symptom. One checker silently discarded the high bits of a teacher's expected output. A student could be told to build the wrong circuit.

Start with a common set of fixtures, then extract the code that resolves a pin, assigns its width, samples the signal and reports the first mismatch. Keep scoring policy outside this code. Each fixture should specify reset behavior, input order, clock edges, value and unknown masks, and the exact failing output. Include 31- and 32-bit boundaries, a floating input, a nested chip, feedback, a sequential example and an unsupported 64-bit assignment. A mode that cannot represent a case must explain that limitation before the teacher distributes it.

**Release test.** Run the same accepted designs and deliberately broken variants through every applicable checker. Require identical observed bits and first failing cases. Archive the test version and simulator version with each result. Export enough information to replay it offline. A sample of 64 vectors cannot establish correctness over all 32-bit inputs.

[The server](../../apps/forge-server/src/classroom.ts) now serializes assignment changes and locks grading inputs on first submission. This protects future writes within one process. Review assignments whose tests changed before this safeguard. Multiple writers would need a transaction in shared storage. Browser device IDs, a bearer key and release of scores are suitable for practice. Students still receive the test specification. For higher-stakes use, integrate institutional identity, private tests, key revocation and an instructor-approved policy for retaining submissions.

### 2. Give the first five minutes a single purpose

A fresh [bare URL](../../apps/forge/src/state/starter.ts) opens a working half adder. The [README](../../README.md) links to Home at `#/`, which promotes a pixel task. [Learn](../../apps/forge/src/ui/Destinations.tsx) opens the machine console, while the syllabus lives at `#/learn`. The [starter](../../apps/forge/src/ui/StarterLab.tsx) displays the result immediately. An instructor can demonstrate it, but a novice can advance without predicting anything.

Keep direct links and the instant sandbox. Give the guided path one question at a time.

1. Predict the two output bits for 1 + 1. Toggle B and point to the wire that changed.
2. Rebuild the missing gates. Put the first failing row next to the actual output. Let the learner follow it back to the responsible gate.
3. Package the passing circuit. Use two copies and an OR gate to make a full adder. Change a chip and show precisely which tests now fail.
4. Use the adder in a wider arithmetic unit. Ask for an explanation of carry versus signed overflow on an unseen example. Reopen that same evidence in the teacher view.

The existing **Teach → Share half-adder challenge** now supports the first two steps manually. The full sequence above is a product recommendation. Make **Learn** show a resume action, the next problem and an explicit link to the syllabus. Keep a direct route to an empty editor for experienced builders.

**Pilot test.** Have a novice find the task, wire it, explain the first wrong row and reuse the chip without a facilitator supplying the answer. Count wrong turns and interventions. A green truth table by itself is insufficient evidence of transfer.

### 3. Make recovery visible and durable

[Autosave](../../apps/forge/src/state/storage.ts) still serializes a whole project to synchronous browser storage. The [daily backup](../../apps/forge/src/state/saves.ts) silently skips snapshots of 2,000,000 characters or more. The new retry path keeps failed writes available in this tab. Closing it during a persistent quota failure can still lose them. [Assembly drafts](../../apps/forge/src/ui/machineDrafts.ts) survive layout edits in memory. Reloading before assembly remains risky.

Show **Saving**, **Saved on this device** or **Unsaved — download a copy** with the last successful time. Move revisions, draft source and the project index into one IndexedDB transaction. Preserve export and import of existing files. Migrate by copying and verifying each document before removing its old entry. Handle conflicting edits from a second tab explicitly.

**Release test.** Interrupt a save between writing content and updating the index. Reopen after quota failure, two-tab edits, browser restart and schema migration. Compare the netlist, program source and grading result with the last acknowledged revision. Verify a fresh-browser restore using an actual exported course backup.

### 4. Separate editing, simulation and presentation one operation at a time

The [editor store](../../apps/forge/src/state/editor.ts) combines document history, camera, dialogs, simulation and processor-specific state. [Routing](../../apps/forge/src/state/route.ts) imports launchers and separately specifies how to parse a URL, open it and infer it again from a project. The live-room fragment was being replaced before the editor could read it. [Canvas2D](../../apps/forge/src/canvas/Canvas2D.tsx) and [Scene3D](../../apps/forge/src/view3d/Scene3D.tsx) span roughly 2,450 and 5,770 lines. Both implement consequential interaction behavior.

Begin with **reconnect one wire**. Represent the edit, cancellation, validation, history entry and resulting electrical change in a document operation. Have the two views translate pointer or keyboard input into that operation. Test that both produce the same serialized circuit, one undo step, equivalent probe values and no change after a canceled drag. Then move chip extraction and pin edits through the same boundary. Leave camera state, hit testing and drawing in the views.

Separate revision tracking for electrical edits, visual layout and program drafts. A coordinate move should schedule drawing without recompiling a CPU or rerunning test vectors. Currently the [pipeline cache](../../apps/forge/src/game/pipelineSignals.ts) can reuse the last electrically equivalent project, but a board switch or garbage collection may force a repeat. Finally, define each route with its parser, canonical URL and lazy launcher together. Test that opening, reloading and going Back all agree.

### 5. Prove compatibility and accessibility on real assignments

The [Logisim importer](../../apps/forge/src/interop/logisim/import.ts) reports unsupported cases. Custom appearances and some memory, counter and multiplexer configurations still need review. Ask instructors for independently authored files with permission. For every file, compare supported pins, clocks, reset, vectors and waveforms before and after a round trip. Report the denominator, unsupported reasons and first divergent cycle. A file that opens can still behave differently.

The course contrast repair and keyboard-operable challenge rows are a start. Test a full wire, reconnect, inspect, undo and submit sequence with keyboard alone and a screen reader. Repeat at 200% zoom, on touch, in both themes, Firefox and Safari. Verify that logic state is readable without color. [Teaching](../../apps/forge/src/ui/teach/Teach.tsx) and [sharing](../../apps/forge/src/ui/share/shareCopy.ts) still fall back to English for several locales. Check the whole classroom path with native speakers before advertising full coverage.

## Changes made during the review

| Previously observed | Change and regression evidence |
| --- | --- |
| Undo, clearing the final part or continuously panning could leave a stale draft. | [Recovery tests](../../apps/forge/src/state/storage.test.ts) cover those actions, untouched examples, retry after switching, deletion and damaged indexes. Home repairs only the drafts it needs to show. |
| A shared challenge could lose upper output bits. A teacher had to inspect the link manually. | [Challenge tests](../../apps/forge/src/state/share.test.ts) check 16-, 31- and 32-bit values and reject wider outputs. The [student preview](../../apps/forge/e2e/teach-challenge.spec.ts) shows locked pins and the goal without solution gates. |
| Changing a code or class could leave a previous submission target or roster active. | [Connected classroom tests](../../apps/forge/e2e/classroom-connected.spec.ts) cover switching, reopening, teacher key recovery, releasing scores and verified CSV export. [Server tests](../../apps/forge-server/src/classroom.test.ts) cover rubric locking. |
| Long named-wire paths could disconnect. Timing, trace history and upper bus bits could mislead students. | [Tag resolution](../../apps/forge/src/sim/wiring.ts), [timing](../../apps/forge/src/sim/timing.ts), [recording](../../apps/forge/src/sim/watches.ts) and [long-path tests](../../apps/forge/src/sim/engine.test.ts) now cover these cases. A finite evaluation budget can still label especially complex, deeply reconverging paths as oscillation. Distinguish budget exhaustion from proven feedback in a future diagnostic. |
| Moving a CPU component could run a new simulation and discard draft edits or trace selection. | [Pipeline regression tests](../../apps/forge/src/game/pipelineTrace.test.ts) check reuse and invalidation. [Drafts](../../apps/forge/src/ui/machineDrafts.ts) survive wiring and movement for MIPS and RISC-V. The dual-core and GPU editors still have separate draft handling. |
| A damaged course URL could blank the app, the dual-core timeline used an undefined function, and a cold 2D link loaded unrelated code. | Initial routes resolve before rendering. The course progress count uses a [small index](../../apps/forge/src/course/lessonSteps.ts) checked against lesson content. 3D loads on intent. |
| The offline worker could retain private responses. A new install could miss the JS needed to reopen the first board. | The [worker](../../apps/forge/public/sw.js) restricts caching to the public shell and static files. A [production smoke test](../../apps/forge/scripts/smoke-production.mjs) checks route sizes, fresh classroom responses, offline reload, a working Carry output and live-invite handoff. Offline coverage extends to previously loaded resources. |

## Performance evidence

Fresh Chromium contexts, production Vite previews, reduced motion, external fonts blocked. The baseline used a 1280 × 800 viewport and the production smoke test used Chromium's default 1280 × 720 viewport. Sizes are the sum of separately gzip-compressed JavaScript and CSS response bodies after network idle. The baseline was captured from the working tree before this pass. Byte counts exclude images, HTML, browser overhead and server compression choices. These are payload comparisons, not latency measurements.

| Direct URL | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Home `#/` | 1,049,140 B | 856,430 B | 18% |
| Teach `#/teach` | 1,060,993 B | 869,663 B | 18% |
| Half adder `#/starter` | 1,758,460 B | 1,304,029 B | 26% |

The remaining 2D load is substantial. Split the example and processor launchers before spending more time on small React component optimizations. The CI ceilings of 900, 920 and 1,340 KiB are regression guards. Measure the 95th percentile of navigation to the first successful toggle on the slowest supported school laptop. Track pointer-to-paint during a wire drag and frame times on a real processor board. Publish hardware, browser, circuit, sample count, cold and warm runs, and dropped frames.

Two local Node 24 microbenchmarks isolated repeat work. For 2,000 sender/receiver pairs driving inverters, median time for 2,000 net lookups fell from 25.90 ms to 0.60 ms. For a 181-cycle RISC-V example with three cache configurations, median retrieval of comparison rows after layout-only edits fell from 59.214 ms to 0.030 ms. Each used nine measurements. Neither measures an entire simulation, general editor speed or browser frame rate.

## What would justify a comparative claim?

[MIT's public Computation Structures materials](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/) and the [32-bit ALU lab](https://computationstructures.org/exercises/alu/lab.html) provide a concrete benchmark for modular design, testing and explanation. They do not imply endorsement. [Turing Complete](https://store.steampowered.com/app/1444480/Turing_Complete/) sets a useful bar for learning computer architecture through puzzles. [Logisim-evolution's test vectors](https://github.com/logisim-evolution/logisim-evolution/blob/main/docs/test_vector.md) provide a reference for distinguishing independent cases from stateful sequences.

Run the existing [paired processor study](../../apps/forge/scripts/pilot/README.md) and add an independently authored beginner transfer task. Give equal practice and counterbalance editor order. Compare puzzle learning separately from editor productivity. For teachers, measure minutes to publish, recover one student's work, diagnose a wrong answer and export verified results. For students, report unassisted completion, a blind explanation score, retention a week later and time on tasks passed in both tools. Include failures, withdrawals and uncertain results. No participant comparison was conducted during this review.

## Repeat the critical checks

From the repository root, with dependencies installed, run

```sh
pnpm lint
pnpm test:forge
pnpm --dir apps/forge-server test
pnpm --dir apps/forge exec playwright install chromium firefox webkit
pnpm build:forge
pnpm --dir apps/forge smoke:production
pnpm --dir apps/forge exec playwright test --config=playwright.path.config.ts
pnpm --dir apps/forge exec playwright test keyboard-reconnect.spec.ts project-recovery.spec.ts teach-challenge.spec.ts classroom-connected.spec.ts share-inputs.spec.ts recent-projects.spec.ts
pnpm --dir apps/forge build:portable
pnpm --dir apps/forge smoke:portable
FORGE_PORTABLE_URL="file://$PWD/apps/forge/dist-portable/Bitloom.html" pnpm --dir apps/forge exec playwright test forwarding-lab.spec.ts --config=playwright.path.config.ts --project=chromium-1440x900
```

The [root scripts](../../package.json) still route several rendered, end-to-end and bundle checks to the older `apps/web` product. Keep Forge-specific checks visible in [CI](../../.github/workflows/ci.yml). The [teaching guide](teaching-and-collaboration.md) covers the no-server activity, server setup and grading limits.

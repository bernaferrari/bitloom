# Console playtest · 12 December 2026

Three independent AI reviewers played successive builds in fresh Chromium sessions. Each received the local game and the same comparison target without source code, prior ratings or the design history. The reviewers estimated Turing Complete scores from its [Steam listing and screenshots](https://store.steampowered.com/app/1444480/Turing_Complete/). They did not play the competing game. These scores describe opening impressions. They cannot establish retention, campaign length, commercial readiness or which complete game people prefer.

| Area | Opening build | Second build | Third build | Turing Complete estimate |
|---|---:|---:|---:|---:|
| Appeal | 9 | 9 | 9 | 8 |
| Clarity | 8 | 8 | 9 | 7 |
| Visual quality | 9 | 9 | 9 | 7 |
| Fun | 7 | 7 | 8 | 9 |
| Progression | 6 | 8 | 8 | 9 |
| Depth | 8 | 7 | 7 | 10 |
| Engagement | 7 | 8 | 8 | 9 |

## What players did

1. The first reviewer repaired the calculator, wired power and cleared the opening arcade board. After each circuit they had to return to the console to find the next one. Wins now name the next mission. A miniature console responds during early builds on larger screens.
2. The second reviewer built NOT and reused it in AND. Two terminals looked connected even when the circuit was open. AND now leaves room for interconnects. Open inputs have rings and coincident pins get a warning. The step-by-step NAND solution is optional.
3. The third reviewer built NOT, tried it on board 4, turned moves into a program, edited the program and cleared the board in five moves. They almost skipped that part. The final revision promotes Play Pixel Run after NOT, shows the board number and enables the miniature power switch in the power lesson. This last adjustment received automated regression checks only.

## Next comparison

Give first-time students the game without hints from an observer. Record whether they independently repair the calculator, explain why XOR works, reuse NOT in AND, and change the robot’s route in code. Watch for the first point where they leave voluntarily. Ask returning players to build and run a program on their own CPU. A credible comparison needs humans who have played both games through late campaign hardware and software challenges.

## Follow-up blind reviews

Two more independent AI reviewers explored the console and later chapters. They used the same indirect comparison method. The second saw an intermediate build during development. Neither reviewed the final packaged app.

| Area | Review 4 | TC estimate 4 | Review 5 | TC estimate 5 |
|---|---:|---:|---:|---:|
| Appeal | 9 | 8 | 8 | 8 |
| Clarity | 8 | 7 | 7 | 7 |
| Visual quality | 9 | 7 | 8 | 7 |
| Fun | 8 | 9 | 8 | 8 |
| Progression | 7 | 9 | 8 | 9 |
| Depth | 8 | 10 | 9 | 10 |
| Engagement | 8 | 9 | 8 | 9 |

The fourth reviewer cleared board 4 with their own NOT gate and replayed the generated assembly. The fifth cleared board 1, ran a program and passed Echo. Both inspected later puzzles. Neither completed the CPU or GPU campaign.

The chapter label now stays consistent across the console and editor. Direct jumps to Draw a circle offer Fold and Multiply 4 with return links. The ALU explains the gate-count metric. The parts bar leaves space for cost metrics. The GPU finale shows a pixel preview and a single pixel score. Pixel Run recommends Board 4 by name and tracks CPU solutions separately. A reviewer reported that a replay closed unexpectedly during development. In a separate stable session the editor remained open eight seconds after success. The cause was not established.

## Reviews during the cartridge redesign

These are observations from two additional AI playtests. The reviewers used fresh browser profiles and did not read the implementation before playing. They did not conduct a timed head-to-head test against another game.

One reviewer with experience in logic and assembly reached 7/85 on the console and completed the original nine Signal Crew missions. They rated the first impression 9/10, early play 8/10 and potential depth 9/10. Their confidence in sticking with the game was 6/10. They found that a decoder implemented with ROM looked free in the old gate ranking and that a circuit changed numbers between views.

The console, course map and Progress now share a chapter sequence. The opening repair contributes one point in addition to 84 circuits. The console separates memory capacity from gate count and lets you compare with the reference design. The manual design notebook lets you preserve alternatives. Three additional Signal Crew missions start from an empty editor.

A second reviewer played the production build on desktop and a 390 × 844 emulated touch screen. The strongest moment was using their own inverter to clear Pixel Run board 4 in five moves, then running the route as assembly. They also wanted to keep lighting the pins on the motherboard.

| First impression | Delight | Clarity | Engagement |
| --- | ---: | ---: | ---: |
| Desktop | 9/10 | 8/10 | 8/10 |
| Emulated phone | 8/10 | 6/10 | 6/10 |

The reviewer reported three places where they might stop. Each led to a change after the review.

- Dragging a gate from the phone tray did nothing. The tray now supports swipe-to-place and two taps. The shorter victory sheet leaves the circuit visible on the tested English NOT and AND lessons.
- The Three Keys story promised a vault, but its result was a number. The player's actual output now opens and closes the vault. Try A, B and C on the solved chip or the test bench.
- A Pixel Run win used “Next” for both another arcade board and another circuit. The handheld now names the board, the circuit action says “Build”, and a strip connects each move to its CPU command.

The reviewer did not rescore these changes. Full-campaign play time, human preference, week-one retention and Steam readiness remain unmeasured.

## A small student pilot

Give the same offline file to students on their own computers. Start without a walkthrough. Ask permission before recording observations. Keep the session local. Record time to first repair, how many people build NOT without help, and whether they can explain why flipping a bit changes the robot's route. At the first voluntary stopping point, ask what they expected to happen next.

A week later, count voluntary returns separately from assigned class sessions. Ask returning players to choose a daily board, a shared picture or a loop, then change a circuit and explain its effect. Compare these results with a group that used the same time budget for another simulator. Report prior experience and sample size with each result.

## Build verification

| Check | Result | Scope |
| --- | --- | --- |
| Forge unit suite | 1,977 passed across 249 files | Includes simulator, circuit puzzles, saved progress and game logic. |
| Campaign browser suite | 168 passed | Production renderer tested at 1440×900, 1024×768 and 800×1280 with touch. Some cases also use phone sizes. |
| Accessibility checks | 16 screens or states, no violations reported | Automated axe checks for WCAG 2.0 and 2.1 A/AA tags. Manual assistive technology testing is still needed. |
| Daily boards | 366 dates beginning 1 December 2026 | Every board was distinct, portable, solvable in 6–14 moves and used the inverter on its shortest tested route. |
| Audio | 198 seconds, four rounds | Repeated tempo edits, gate changes, program runs, playback stops and switching screens. The eight loop contexts closed. The shared effects context stayed available. |
| Classroom ZIP | Passed in offline Chromium | Unpacked locally. Language, calculator repair and drum-pad edits persisted across reloads in all six interface languages. |
| Standalone HTML | Offline Chromium and WebKit passed | Chromium also exercised 3D and WAV export. WebKit used desktop and phone emulation. No physical mobile hardware was tested. |
| Apple Silicon app | Passed packaged smoke test and ZIP integrity check | Unsigned local playtest. No distribution or store approval was attempted. |
| Repository lint and TypeScript | Passed with warnings | Existing warnings remain. |

An earlier wide editor run stopped after 29 failures and 21 passes, with two cases interrupted, one skipped and 379 unrun. Some failures were stale test assumptions. The chip touch and wire-direction suites subsequently passed all 15 checks after targeted updates. Camera recovery, panel interactions and signal inspection still need a complete rerun. The campaign suite does not cover the entire editor.

### Reproduce locally

From `apps/forge`, use `pnpm test`, then `pnpm build:portable` and `pnpm smoke:portable`. Playwright Chromium is required for the browser checks. Run `pnpm lint` from the repository root. The [desktop guide](../../apps/desktop/MACHINE_PLAYTEST.md) explains the separate packaged build. The [classroom handout](classroom-start.txt) includes the same introductory challenges in English, Brazilian Portuguese and Hindi.

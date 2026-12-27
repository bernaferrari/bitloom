# Logigood first-use and classroom review

**Ready for guided trials. Hold off on a launch push or graded deployment.** The best moment is when one change moves the switches, lamps, equation and truth table together. The worst is sending that discovery to a friend and losing the exact example.

This review covers the local Forge build. One independent agent received only the running app and test instructions, another checked course and grading behavior. I tested the sender and recipient in separate Chromium sessions, checked two screen sizes and reviewed implementation and repository entry points. These are expert observations. We have no student success rates, public deployment audit, proof of uniqueness or star forecast.

[Desktop](editor.png) · [Phone](phone.png) · [What the recipient saw](recipient.png)

## Blind review

The reviewer knew the URL and received no product pitch. They solved Carry, built and tested a switch → NOT → light circuit on desktop and touch, used 3D and solved the wiring puzzle without help. Dragging to a component body worked. Preserve these interactions.

**The most serious usability finding was apparent loss of work.** After building the inverter, choosing New circuit and refreshing brought the inverter back. Choosing New circuit, opening the AND starter and refreshing brought the AND board back instead. Undo could not retrieve the earlier work. Both used #/build. The reviewer could not find recent projects. The [storage layer](../../../apps/forge/src/state/storage.ts#L50) saves separate IDs, skips blank boards and the [route](../../../apps/forge/src/state/route.ts#L138) restores the most recent project. The [Home screen](../../../apps/forge/src/ui/Home.tsx#L52) has a project list behind the logo. This is a confirmed recovery and navigation problem. There is no evidence that the original file was deleted. Give each document a stable local URL and make recovery visible from the editor. Test by reopening both documents after a restart.

At 390 × 844 the reviewer saw the success message without the explanation of binary addition. The inspector cut off the suggested experiment and gave little indication that it could scroll. Reserve space for the next action and keep the explanation accessible through a tap on the equation.

## Fix before a public push

1. **A shared example loses its point.** Open the half adder, switch B on, confirm A=1, B=1, Sum=0 and Carry=1. Use Share and open the link in a fresh session. I got A=0, B=0 and both lights off. The default [share popover](../../../apps/forge/src/ui/share/SharePopover.tsx#L36) sends the project. Capture the input values, selected output and optional question. Test all four rows across two browser contexts. For sequential circuits, explicitly distinguish a reset from replay.
2. **Recipients lose the explanation.** The shared view changes the logo, colors and typography, drops the [inspector](../../../apps/forge/src/ui/Editor.tsx#L225) and leads with “2 gates · 24 ps · 2.4 µm²”. Keep the same workbench, explanations and row controls in a safe, temporary copy. Make Remix preserve the experiment. Label [timing](../../../apps/forge/src/sim/timing.ts) and [area](../../../apps/forge/src/sim/area.ts) as estimates and tuck them into details.
3. **The repository sends visitors to two products.** [README](../../../README.md) opens with Signal Foundry, a naming conflict and Relay Garden. The editor says Logigood. The tab, manifest and share text say Forge. The quick start sends visitors to apps/web via pnpm dev. The featured starter link points at localhost. Pick one public name, put a hosted playable example and short captioned recording first, give one clean-checkout command for that experience, and move architecture history below it. Check that every link works from a new machine.
4. **The reviewed result is not reproducible from HEAD.** At review time the working tree included untracked components, tests and images. The root build and browser matrix target the older web client and omit Forge's production bundle and browser suite. Add a clean-clone job for the exact demo, its shared recipient, keyboard route and phone layout. Include every required source file in the release.
5. **The first success teaches less than it could.** The task asks for Carry, then sends a successful learner back to wiring a switch to a light. Ask “Can you make Sum fail in exactly one row?” Let them swap XOR for OR, discover the 11 case and repair it. Keep the simple wiring exercise available for people who need it.

## Fix before counting marks

6. **Confirmed grading error.** For the assignment S=A, a D flip-flop with D=1 and CLK=A passes rows 0 and 1, then fails when A returns to 0. The [grader](../../../apps/forge/src/classroom/gradeCore.ts#L167) keeps state across rows while the reference checks exclude memory only on the teacher side. Reject stateful and feedback submissions for combinational specs, including nested chips. Add the reproducer to both server and local tests. Use explicit reset and ordered sequences for sequential assignments.
7. **Coverage needs to travel with the score.** Classroom samples up to 64 rows beyond eight input bits and rejects clocked references. Print tested rows, full input space, sampling seed where applicable, and replayable failures. Document the separate [CLI grader](../../../apps/forge-grader/gradescope/README.md) for clock sequences.
8. **Opening an example earns completion** in [Course](../../../apps/forge/src/course/Course.tsx#L446). Distinguish opened, attempted and demonstrated. Ask for a prediction or passing test before marking mastery.
9. **Device plus name is insufficient evidence of enrollment.** Keep practice low stakes. Use an institutional hand-in mechanism for credit and test on shared lab machines. Verify recovery when students change devices.
10. **The waveform-like chart can teach the wrong abstraction.** [CaseScope](../../../apps/forge/src/ui/CaseScope.tsx#L41) spaces rows equally by combination. Label its axis “Input cases” and reserve time units for simulated timing. Clearly distinguish Boolean illustrations, estimated costs and real hardware measurements.

## Friction and accessibility

11. The [phone view](phone.png) truncates “Half adder” to “Half ad…”, loses the switch hint and shows tiny symbols amid large vertical gaps. Increase the apparent control size and test actual hit areas on hardware. Keep a short action hint visible until the first toggle.
12. “New circuit” is buried in the desktop footer. Put New, Recent and a clear save or temporary status beside the document title. The starter is disposable until a document edit. Signal this before a learner leaves.
13. Show the question “Why?” on the output itself on focus or selection. Dotted table headings and blue halos alone are weak indicators. Add an independent shape cue for traced paths and visibly retain the chosen truth row in the inspector.
14. [Trace limits](../../../apps/forge/src/ui/traceLogic.ts) are silent. The inspector shows the first eight upstream parts, skips wider pins and disappears beyond 64 wires. Suggestions require a small flat circuit of at most 64 parts and six switches. Say where tracing stopped, offer expansion and distinguish unsupported analysis from a genuinely constant output.
15. “Try” flips an output by changing inputs. That is useful exploration. It provides no evidence that the design meets a specification. Separate “Find inputs” from “Check my design”. Let the student predict before revealing an answer.
16. The [share dialog](../../../apps/forge/src/ui/share/shareCopy.ts#L3) falls back to English for Hindi, French and both Chinese locales. Test the whole invite, explain, edit and return flow with native speakers. Translate errors and recovery instructions as well as controls.
17. Automated axe checks of the initial editor reported one missing top-level heading on desktop and no violations on the phone. Add a meaningful document heading and manually verify keyboard-only placement, wiring, undo and repair with a screen reader. Automated checks cannot establish usable editing.
18. “2D / 2.5D / 3D” asks beginners to choose a projection before they know why. Give the spatial view a job. Select a gate, reveal how its two inputs combine, then return with the same selection and state. Keep the middle projection in view options until testing shows it helps a task.

## Product experiment

**Share a circuit with one wrong answer.** A learner draws the behavior they want by editing a truth table, or pins the current working behavior before a change. They can send a bug with one failing case selected. The recipient predicts, runs the case, follows the signal, fixes the circuit and sends back a replay of the repair. Show how many cases were checked and which still fail. Accept electrically equivalent solutions. A mismatch alone cannot identify a uniquely faulty gate.

Start with two switches and two lights. Give the half adder an OR in place of XOR. Three combinations still pass. The fourth adds 1 + 1 and displays 11 instead of 10. One change repairs it. A recording can show the entire story without narration. Do not build another simulator for this. Connect the existing [challenge](../../../apps/forge/src/ui/share/ChallengeCard.tsx), [counterexample](../../../apps/forge/src/ui/ExperimentPanel.tsx) and [explanation](../../../apps/forge/src/ui/OutputTrace.tsx) features.

[CircuitVerse](https://circuitverse.org/) already offers combinational analysis, timing diagrams and embeds. The [Computation Structures ALU exercise](https://computationstructures.org/exercises/alu/lab.html) already tests expected against actual outputs. The hypothesis worth testing is whether giving a novice a shareable, repairable failure makes debugging easier to understand and more enjoyable.

Use the [student trial plan](../student-workbench.md). Add a handoff between two fresh browsers. Proposed launch gates are 9 of 10 beginners explaining Carry unaided in 45 seconds, 8 of 10 building and checking XOR in three minutes, and 10 of 10 shared examples replaying exactly. Record voluntary remixes, whether partners can explain the fix, and whether instructors assign a second lab. These targets are proposals, not measured results.

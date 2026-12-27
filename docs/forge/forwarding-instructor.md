# Teaching RISC-V forwarding

**Staff only.** The student archive supplies a complete nine-stage computer and a working ADD32. Release it after those assignments close, or give continuing students the lab sheet and app alone. Keep the teaching kit, grader and worked example private.

Allow **75–90 minutes** as an initial estimate for students who already know register dependencies, RV32I arithmetic and a five-stage pipeline. Students decide which value reaches Execute, design a program that exposes two distinct faults, and use cycle evidence to explain the result. Each student can reuse the four-bit adder they built from gates, replicated eight times inside their processor. The supplied pipeline includes fetch, decode, register file, load-use interlock, caches and branch control.

## Rehearse before assigning

1. Extract `Bitloom-Forwarding-Lab.zip` from the teaching kit. On a student device, open `Forwarding-Lab/index.html` and follow its link to the app. Test local file access, worker execution, refresh and downloads. If needed, serve the extracted folder on a course-approved static host.
2. Use **Learn → Resume from file** and select `forwarding-start.bitloom.json`. Export any existing work first. Check that the forwarding table is empty. Returning students with a working adder can use **Learn → RV32I → Forwarding lab** directly. A broken prerequisite takes them back to the earlier exercise.
3. In a separate staff profile, open **Teach → Review computer work → Open student work**. Select both the starter and `forwarding-example.bitloom.json`. Choose **Grade through → Forwarding lab**. Expect **0/8** and **8/8**. The default **Computer** checkpoint gives both 9/9 for the supplied prerequisites.
4. Select the example, choose **Replay forwarding lab**, and try the two fault buttons. Check the first changed operands against the table below. Practice returning a comment and importing it on the student device. Use a protected course submission system to associate names with files.

## Run the class

| Minutes | Activity | Question for the room |
| --- | --- | --- |
| 0–10 | Draw three consecutive instructions, two writes followed by a read. Record a prediction before simulation. | Which write is later in program order when the reader reaches Execute? |
| 10–30 | Complete the eight-row table. Run the supplied two-line program. | Why can a destination number equal x0 even when there is no useful write? |
| 30–55 | Write one test body that exposes both faults. Compare three final words. | Does each wrong value survive until the store? |
| 55–75 | Trace both failures and write the argument. Swap explanations with a partner if course policy permits. | Can someone else reproduce your claim from the PC, cycle and register? |
| 75–90 | Try a masking change, restore the diagnostic, rerun and export. | If both versions store the same value, what can you conclude about the selector? |

The driver initializes x31 to 3, executes the body with x31 equal to 3, 2 and 1, then stores x10 at **byte address 64** and halts. A 16-line instruction cache lets the short loop run with fewer fetch delays on later passes. Each variant starts from reset. A cold pass may separate a producer and consumer enough to conceal the hazard. Timing belongs to the teaching model. A held instruction can appear more than once in the trace.

Use 1–8 integer register or immediate ALU instructions. Students may read x31 but must leave it intact and write x10 at least once. The app checks the assembled instructions, so aliases work and comments do not count. The load, store, branch and loop controls belong to the supplied tests. The source for the earlier cache lab stays separate.

## Score out of 12

**Eight automatic points** use rubric `bitloom-forwarding-v1`. Each row address encodes, from most to least significant bit, source equals x0, source equals MEM destination, and source equals WB destination. Both operand lanes use the same ROM. The numbers on the trace show values at the mux inputs, including values that are irrelevant for a particular instruction.

| Points | Required evidence |
| ---: | --- |
| 1 | Row 000 selects RF. |
| 1 | Row 010 selects MEM. |
| 1 | Row 001 selects WB. |
| 1 | Row 011 selects MEM, the younger producer. |
| 1 | Rows 100 through 111 all select RF to preserve x0. |
| 1 | The supplied pipeline program agrees with the sequential instruction model and stores 17 at byte 64. It exercises a load-use dependency, two writes, x0, a store and a branch. |
| 1 | Changing row 011 to WB changes a defined operand and the final word. |
| 1 | Changing row 001 to RF changes a defined operand and the final word. |

The pipeline test requires a working ADD32 and a filled table. The final two points require all six preceding checks and a correct run of the submitted program. A selector change, stall, missing store or intermediate error alone earns no detection point. The same wrong word may expose both faults. A valid file without this lab scores zero. Review invalid files separately.

**Four points for reasoning** are marked by staff. Record these separately in your course gradebook. Award each point independently, including for a student who accurately explains why their test masked a fault.

| Point | Look for |
| --- | --- |
| Prediction | A specific value or producer and a reason grounded in instruction age. A well-reasoned prediction can be revised. |
| Priority | Cycle, PC, register, values and a causal link from the choice to the final word. |
| Missing WB | The same chain of evidence for the second fault, distinguishing RF from WB. |
| Masking | A concrete change that makes a wrong choice invisible and an explanation of why. |

Written responses and predictions are editable. A file cannot establish when a prediction was made or who wrote it. For a higher-stakes check, ask the student to predict a new outcome aloud and then modify the program in front of you.

## Worked example

The file `forwarding-example.bitloom.json` contains this body. Accept other solutions, including ones that expose the fault on operand B or store zero in the control run.

```asm
addi x5, x0, 3
addi x5, x0, 9
add x7, x5, x0
addi x6, x31, 4
addi x8, x0, 2
add x10, x6, x7
```

| Run | First changed operand in this build | Word at byte 64 |
| --- | --- | ---: |
| Working CPU | Final x7 is 9 and x6 is 5 | 14 |
| Reversed priority | Cycle 51, PC 12, operand A reads x5 from WB. It sees 3 instead of 9. | 8 |
| No WB forwarding | Cycle 54, PC 24, operand A reads x6 from RF. It sees 7 instead of 6. | 15 |

The first fault makes x7 carry the older 3 into the sum. For the second fault, the independent x8 write creates a one-instruction gap. The read of x6 occurs with the new value in WB. On the final pass at cycle 64 the old x6 is 6 and the new value is 5. This explains the final 15. Replacing the x6 producer with `addi x6, x0, 5` makes old and new values agree on warm passes. Ask students to predict which point disappears. Cycle numbers depend on the program and simulator version. Grade against the student's replay.

## Return feedback and collect revisions

- Collect one `.bitloom.json` export per student. For 2–200 files select **Grade through → Forwarding lab** in Teach and wait for the local replay. The summary counts each criterion among replayed labs. Check missing or unreadable work separately. The first-issue filter groups submissions by their earliest failed check. A single file opens directly for replay.
- Use **Download all rows as CSV** for all eight automatic outcomes, including filtered-out rows. Explanations, source code and notes stay out of this spreadsheet. Read them in the individual review.
- Set **Return to stage → Forwarding lab** and ask a focused question, for example “At the last read of x6, what value is still in RF?” Select **Download work with feedback**. Match the file to the intended student before returning it. The student can import the note over newer work, write a response and export again. Retain separate versions according to course policy.
- To grade from the extracted staff kit with Node.js 22 or newer, run the following commands. See the [offline grading guide](computer-grading.md) for file limits, exit codes and storage guidance.

```sh
node forge-grade.mjs --computer forwarding-example.bitloom.json --through forwarding
node forge-grade.mjs --computer submissions --through forwarding --format csv --output forwarding.csv
```

For Gradescope use `forwarding-autograder.zip` for the **eight automatic points**. Keep the four staff points separate. Test the starter, staff example and an invalid file in your own hosted course before publishing. No hosted course is needed for the browser or CLI workflow.

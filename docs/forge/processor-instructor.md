# Teaching the processor lab

**Keep this guide and the full teaching kit with staff.** The student processor ZIP contains answers to the nine introductory exercises. Release it only after that assessment closes or when supplying those prerequisites is intentional.

The lab targets combinational reasoning, hierarchical design, HDL verification, assembly, pipelining and cache behavior. These topics overlap [MIT 6.1910's published description](https://catalog.mit.edu/subjects/6/#6.1910) and the public [Computation Structures ALU exercise](https://computationstructures.org/exercises/alu/lab.html). This is an independent exercise. The processor skeleton, its decoder, memories and most pipeline controls are supplied. Students wire the carry chain and test their adder in the integer execution path. Students inspect and synthesize generated Verilog. The exercise covers part of a computer architecture course and does not teach a full HDL design flow.

## Continue into forwarding

Students with a working ADD32 can move directly to **Forwarding lab**. The [instructor guide](forwarding-instructor.md) includes a worked diagnostic, a 12-point rubric and replay instructions. The separate student ZIP supplies the completed adder for classes that start with pipelining.

## Before class

1. On a managed student laptop, open the extracted HTML locally. Test saving, refresh, downloads and importing a file. If local files are restricted, serve the extracted directory on an approved static origin. Confirm the host allows bundled workers. No account or server is required for the file workflow.
2. For beginners, distribute just `Bitloom.html` and [the first lab](computer-path.md). Students should export their own nine-stage computer before switching devices. For an advanced class, distribute `Bitloom-Processor-Lab.zip` and allow students to use the supplied prerequisite machine. The student [lab sheet](processor-lab.md) budgets 90 minutes. Allow additional time for first-time tool installation.
3. Check the tools with [the HDL guide](hdl-lab.md). Prepare a shared lab workstation or an alternate demonstration if students cannot install the tools. Agree on accessible alternatives for measuring circuit reasoning.
4. Open **Teach → Review computer work**. Load `instructor-example.bitloom.json`, then choose **Replay both caches**. The exercise is ready when both hardware runs match the instruction model and the loop goal passes. Test a broken submission before collecting work.
5. Set course rules for attribution, collaboration, storage, retention and deletion. The exported file identifies no authenticated student. Use your ordinary protected submission system. Avoid sensitive data in explanations.

## Expected evidence

The 32-bit module has eight copies of the student's four-bit slice. It contains 32 full adders and 64 instances of the original inverter. Rewiring slice 1 to external Cin provides a counterexample at A = B = 0 and Cin = 1. The faulty sum is 17 instead of 1. The sample vectors are a debugging aid. The Yosys equivalence check covers all binary input assignments for this combinational model. It says nothing about the physical clock period.

For the supplied loop, each iteration adds 7 + 3 to the accumulator. Four iterations yield 40. Change the immediate initializing x2 from 4 to 6 to store 60. The assignment compares assembled instructions, so harmless changes to labels and spacing are fine. A hard-coded store of 60 fails the task.

| Six iterations | 4 lines | 16 lines |
| --- | ---: | ---: |
| Final word at byte 32 | 60 | 60 |
| Load hits | 0 | 12 |
| Load misses | 12 | 0 |
| Instruction misses | 40 | 20 |
| RAM wait cycles | 78 | 6 |
| Total cycles in this model | 251 | 113 |

At the first load, cycle 32, byte addresses 0 and 16 correspond to word indices 0 and 4. They both select line 0 in the smaller cache. The previous store placed byte 16 there. In the larger cache, index 4 maps to line 4, leaving byte 0 resident in line 0. The instruction cache changes size too. Students should avoid attributing the full speedup to data misses. A good transfer proposal moves the second word to byte 4, updates both its store and load, holds cache sizes fixed and compares load misses while preserving the result.

## Marking guide · 20 points

| Evidence | Points | Full credit |
| --- | ---: | --- |
| Carry wiring | 4 | Actual hierarchy passes 128 checks. Student locates a deliberately bypassed boundary and explains the first wrong bit. |
| Signed reasoning | 3 | Correct sum and both flags for the two edge cases. Justifies them from signed range and unsigned carry. |
| HDL | 4 | Presents simulation and synthesis results, a counterexample and a correct statement of proof scope. |
| Program | 3 | Both configurations agree with the independent model and meet the six-pass challenge. |
| Memory explanation | 4 | Cites a cycle, maps both word addresses to lines, explains the prior resident and separates instruction misses. |
| Transfer | 2 | Gives a concrete layout change, a controlled comparison and a falsifiable prediction. |

The [batch grader](computer-grading.md) scores only the assigned introductory hardware stages. Its extra ADD32 and processor findings are evidence for the rubric above. Never count nine supplied prerequisites as earned points. The included Gradescope ZIP covers the nine introductory checks only. Check the hosted environment with an instructor account before relying on it. Predictions, explanations and hint counts are editable. Grade reasoning manually.

For an unfamiliar design problem, assign the [32-bit comparison and branch task](alu32-transfer.md) separately. Keep the instructor folder private.

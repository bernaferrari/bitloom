# Teach the first 50 minutes

**Staff only.** Give students the extracted First Lab folder or the `Bitloom-First-Lab.zip` archive. They open `index.html` after extraction. Keep the Teaching Kit, rehearsal examples and processor starter private while grading this lab. The first lab includes built-in hints. Use it for formative work.

## Before students arrive

1. On the same kind of device students will use, extract the student ZIP, open the sheet and launch Learn. Connect one wire, export it and import the download in a fresh browser profile. If local HTML is blocked, serve the folder from an approved static origin that supports bundled workers. Have a separate profile for staff.
2. Open the staff copy of Bitloom, choose **Teach → Review computer work → Open student work** and select all four files in the kit’s `Rehearsal` folder. Choose **Grade through → 3 · Half adder**. These are synthetic submissions assembled and checked with the real simulator.

| File | Through Half adder | Through Computer | Discussion |
| --- | ---: | ---: | --- |
| complete | 3/3 | 9/9 | A correct circuit still needs a defensible explanation. |
| missing | 2/3 | 2/9 | The upload ends after AND. Ask whether a newer export exists. |
| repair | 0/3 | 0/9 | Inspect NOT gate and select row two. NAND has an unconnected input. One broken shared definition affects every later stage. |
| draft | 3/3 | 8/9 | The draft differs from the loaded ROM. It does not affect the first assignment. |

3. Select the **repair** file. Expand **NOT gate** and inspect the actual source of each input. Write a question such as “Which input does NAND receive when A is high?” Choose **Download work with feedback**. On a separate learner profile use **Learn → Resume from file**. Repair the circuit, enter a response, export again and check for 3/3 plus the written response in Teach. The [grading guide](computer-grading.md) covers filters and file handling.
4. Use a blank student workspace for projection. Close the review on shared devices, remove downloaded examples where appropriate and keep student exports in the approved submission system. No school identity or account is required for this workflow.

## In the room

| Time | Student activity | What to listen for |
| --- | --- | --- |
| 0–10 min | Predict NAND output and build NOT. | Ask for a prediction before the first connection. X represents an unresolved signal. |
| 10–20 min | Place the inverter logically after NAND to make AND. | Ask which definition the AND board references. Let the learner follow the chip back. |
| 20–35 min | Predict the addition, wire Sum and Carry, and answer the fault question. | A correct prediction alone is weak evidence. Ask which row distinguishes the two designs. |
| 35–45 min | Disconnect a shared input and repair it with Undo. | Ask why one edit changes multiple tests and why editing each copy is unnecessary. |
| 45–50 min | Pack Half adder, find both instances and submit. | A pending Full adder is expected. Check the selected checkpoint before recording scores. |

Students can choose **Wire list** on any board and work with native controls. Offer a spoken or written truth table and a partner operating the interface if a device or assistive technology prevents independent wiring. Record which parts of the exercise needed help. Timings are planning estimates.

## Five-point rubric

Award one point per passing hardware stage through Half adder. The included `first-lab-autograder.zip` evaluates these three points. Use a three-point Gradescope assignment if using that ZIP. The remaining two points require a human reader and should be posted separately.

- **One point** for A = 1 and B = 0 with expected Carry = 0 and faulty Carry = 1.
- **One point** for explaining that A AND B and a direct connection to A both yield 1 on input 1,1. A single agreement cannot discriminate the circuits.

In the student row, read the answer under the half-adder question. Predictions, hints and replies are editable. Do not use them to establish authorship. For an independent oral check, ask which input would reveal the symmetric fault of connecting Carry to B. A = 0 and B = 1 distinguishes them.

## Next session

Have students bring their own exports back. Start at Full adder, revisit one half-adder instance and predict which other instance will change. Continue through the [computer lab](computer-path.md), then assign the [processor lab](processor-instructor.md) with the student's own chips. A learner who already has working prerequisites can skip the supplied processor starter.

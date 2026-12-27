# Lab · From carry propagation to cache misses

You will put the four-bit adder you built inside a pipelined RISC-V processor. Can two machines running the same program write the same answer and take very different numbers of cycles? Support your explanation with a specific cycle from each machine.

Allow about 90 minutes for the lab. You need a recent desktop browser. The synthesis exercise also needs Icarus Verilog and Yosys. Work locally. Use the course submission channel for your files.

## Set up

Open Bitloom and choose **Learn**. Use your own computer if you completed the first nine stages. If your instructor assigned the processor lab by itself, choose **Resume from file** and select `processor-start.bitloom.json` in the extracted processor kit. Export any existing work before replacing it. Run the four-bit program and finish the stage. Select **Build a 32-bit RISC-V processor**. The supplied starter includes completed introductory circuits. Its first nine checks can establish readiness only.

## 1. Propagate carry across a word · 20 minutes

Sketch two predictions for `0x7fffffff + 1` and `0xffffffff + 1` with Cin low. Give the 32-bit sum, carry out and signed overflow for each. Where does the sign change?

Each slice is a copy of your four-bit design with its low carry tied to an input instead of ground. Slice 0 contains the least significant bits. Its output carry is worth 16. Choose the driver of each open carry input. Observe the first mismatch. Once connected, deliberately bypass one boundary and find the lowest wrong bit. Record a failing input, then undo the change.

Pass all 128 checks. Select sample 3 or 4 to compare the results with your predictions. Use **Open adder in editor** to explore the hierarchy and **Learn** to return. Changes to an editor copy stay separate from this assignment.

## 2. Inspect the generated hardware · 20 minutes

Use **Download Verilog** to save the wired circuit. Follow the [simulation and synthesis guide](hdl-lab.md). Explain which checks exercise individual inputs and which establish a result for every binary input. Save the synthesis statistics and one counterexample. If the tools are unavailable, tell your instructor which checks you could run and leave the missing results explicitly unverified.

## 3. Run the processor · 25 minutes

1. Select **Install in RISC-V**. Locate the initialization, two loads, two additions, loop counter, branch and final store. Work out the first result before running.
2. Predict which cache has fewer load misses. A line holds one four-byte word. On a store this machine fills the line and writes to RAM. The prediction is recorded on the first run. You can change your reasoning in your explanation.
3. Run both configurations. Record instruction misses and load misses separately. Change **only the initial loop count** so the final store writes 60 to byte address 32 after twelve loads. Keep the addresses, operands and loop body intact. Run again.
4. Check the result against the independent instruction model. Matching the model tells you whether the hardware followed your program. The loop challenge also checks whether you wrote the requested program. The simulator stops after 2,048 cycles or a terminating event. Here `halt` is a teaching convention that lets the pipeline drain.

## 4. Explain the trace · 25 minutes

Open **Explore the trace**. Compare the first load under four and sixteen lines. The instruction in Execute may be younger than the memory request. Use **Next memory request** and the cycle slider to identify which word was already resident. For a direct-mapped cache, the index is the word address modulo the number of lines.

| Observation | 4 lines | 16 lines |
| --- | --- | --- |
| Final value at byte 32 | | |
| First load cycle, requested byte, line, previous resident | | |
| Load hits and misses | | |
| Instruction misses | | |
| Total cycles | | |

Write your explanation in the lab. Cite a cycle and both addresses. Distinguish what your evidence tells you about load conflicts from what it tells you about total cycles. Propose a change to the data layout that could reduce conflicts without adding cache lines. Explain how you would test it.

## Hand in

- Select **Export work** after entering your explanation. Submit the resulting `.bitloom.json` file. It includes the actual chip wiring, assembly source, carry connections and written response. The receiving computer reruns the experiments.
- Submit `bitloom-adder.v` separately, with the predictions, table and tool results your instructor assigned. Keep a backup outside the browser.
- Reopen the export under **Teach → Review computer work** and choose **Replay both caches** to check it. Reviewing a file leaves your own work in place.

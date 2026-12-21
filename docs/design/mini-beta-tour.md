# Follow a number through the Mini-Beta

Open **Assembly lab** from Build. You can try a program before you finish the hardware.

## Find where 7 went

In **Echo**, press **Step** twice. See which register holds 7 after the first line. Did the second line send that register? Pick another instruction for line 2, then **Run**. The lab tries a second input to make sure your fix works for both numbers.

The Mini-Beta has three writable registers, R0 through R2. Each holds a number from 0 to 255. R3 always reads as zero. The program counter, PC, holds the address of the next instruction. PC starts at zero, while the code editor numbers lines from one.

## See what the wires do

On Build, choose **All chapters → Build a CPU → Read the instruction**. Open **Trace an instruction**.

![The decoder sees an addition with 7 as the literal and R3 as its zero input](mini-beta-trace.png)

The first instruction, `LDI(7, R0)`, loads 7. The circuit sees `ADDC` because the assembler turns this shortcut into an addition of R3 and 7. Look at the colored fields and follow the result into R0.

Press **Step**. The next instruction sends 7 to the output. Compare the write controls with the previous step. **Try these inputs** sets the switches on your own circuit. Open **Truth table → Expand table** to see all nine output columns at once. Select a row to try a different opcode.

In **Wire the CPU**, start with **First breath**. Carry the wiring forward through loops, memory and input. Each stage has a trace you can rewind.

## Use your CPU in a game

In Pixel Run, finish a board and choose **Turn my moves into code**. Watch the registers as you step through the recording. The score stops when you collect the last charge. A final `HALT()` ends playback. Can you save an instruction by keeping a move in R1 and sending it again later?

[Signal Crew](signal-crew.md) gives the same program different inputs on three boards. Select a robot to follow its registers and play back its route. Once your Mini-Beta is ready, run the same test on your circuit.

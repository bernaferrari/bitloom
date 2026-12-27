# From one gate to a running program

Open [Learn](http://127.0.0.1:5180/#/path) on a local Bitloom server or launch the single-file edition. A fresh browser starts at the inverter. The **Learn** button resumes this device’s computer. [Home](http://127.0.0.1:5180/#/), the [syllabus](http://127.0.0.1:5180/#/learn), the [calculator demo](http://127.0.0.1:5180/#/starter) and the [console](http://127.0.0.1:5180/#/machine) remain directly accessible. **New circuit** starts an empty design. As you earn chips the button becomes **Build with my chips** and brings the packaged definitions into that design.

## First session

1. In the inverter, follow the first failed row. A missing signal reads **X**. Select the round output pin on A and then the open input on NAND. You can drag, tap twice or use Tab and Enter or Space. Toggle the switch and observe the output in both rows.
2. Choose **Pack chip**. The next board places the inverter you wired. Use it to invert a NAND to build AND. Select the title of a placed chip to visit its definition.
3. At the half adder, predict 1 + 1 before seeing the board. Wire both gates. Toggle B and select an endpoint of the output wire that rose to 1. The initial prediction stays in the exported work, including when the prediction was wrong.
4. Build the full adder from two instances of your half adder. Try swapping the interchangeable inputs. Return to the inverter, select its second input and choose **Disconnect**. Check what failed. Undo repairs the shared definition and reruns the dependent circuits. The later wiring survives.
5. Wire the four-bit carry chain. Compare unsigned 15 + 1 with signed 7 + 1. At the ALU, identify the flag for the second case and explain how the carry out and sign bit differ. The explanation is saved for a human reader. The game checks only the flag choice and a minimum response length.

**Trace failure** selects the first mismatch and highlights upstream connections. The highlighted input is a place to investigate. **Show next wire** gives one possible connection and counts the hint. A different implementation can pass the same tests. Select a connected input to replace or disconnect it. Escape cancels a selection. Ctrl or Command with Z undoes the last board edit. Add Shift to redo. **Fit board** shows the whole circuit on a small display. Toggle it again to work with larger pins.

## Work by keyboard

Choose **Wire list** to switch from the diagram to a list of inputs, available sources and live values. Tab to an input, select a source with the matching width and choose **Connect**. Select a new source to **Replace** the wire, or use **Disconnect**. **Fixed wires** lists the connections supplied by the kit. **Your chips** opens the underlying definitions. Toggle inputs and identify outputs by their names. Return to the diagram with the same button.

The optional half-adder lab question asks for a test that distinguishes a faulty Carry connection. Enter your reasoning in Learn so your instructor can read it in the exported file.

## What is reused

The guided activities use fixed component kits with some supplied wiring. The student connects actual simulator pins. Each stage places the preceding circuit by ID. Input and output components define its ports. A chip definition can have many uses, each with its own signals and register state. The numbers in the left column count placed instances inside the furthest board.

| Stage | Inside the finished computer | Checked behavior |
| --- | ---: | --- |
| NOT | 8 | Both input states |
| AND | 8 | All four input pairs |
| Half adder | 8 | Sum and Carry for all four pairs |
| Full adder | 4 | Eight combinations including Cin |
| Four-bit adder | 1 | Sum, Carry and Overflow over 256 pairs |
| ALU | 1 | ADD and XOR over 512 input combinations |
| CPU | 1 | Eight clocked accumulator updates |
| Pipeline | 1 | Nine edges including the initial empty stage |
| Computer | Top level | One program trace and a second diagnostic ROM |

**Open a copy in the editor** creates a separate project with the current chip hierarchy. Use that copy for arbitrary components, new layouts, probing or 3D. Changing a copy leaves the guided machine intact. **Build with my chips** includes the consecutive packaged chips that still pass. A broken definition and its dependants become available again after repair.

## Write and test a program

The final machine is a four-bit accumulator with a three-bit program counter, eight five-bit ROM words and one stage of instruction delay. The high bit selects XOR or addition. The lower four bits hold an unsigned operand. Addition wraps modulo 16. The program counter wraps after address 7. This small instruction set has no branch, data RAM or halt instruction.

Enter up to eight instructions. Blank lines and text after a hash mark are ignored. Unused words become `ADD 0`. Choose **Load ROM** after editing. Step the clock or choose **Run program**. The first edge fills the pipeline. The ninth commits the eighth instruction and fetches the first word again. The trace stops there for inspection. Try this program before looking at the expected trace.

```text
ADD 15
ADD 1
XOR 5
```

The first four observed values should be 0, 15, 0 and 5. The supplied eight-instruction sample ends at 15. The check computes expected results separately from the simulator. The second ROM exercises both operations even if every student instruction has a zero operand. These traces cover specific sequences only.

## Move work or review a submission

Choose **Export work** to download `my-computer.bitloom.json`. It contains the circuit definitions and wiring, source text, loaded ROM, prediction, activity responses, hint counts, test and simulator versions, and check results. Keep explanations free of personal information. Use **Resume from file** to continue on another device. Export the current machine before confirming replacement. A restored machine must run the program again to finish.

In **Teach → Review computer work**, choose **Open student work**. Bitloom reconstructs the allowed kit wiring, reruns the circuits locally and displays the first errors, explanation and clock trace. A changed kit is rejected. A simulator version difference and an uninstalled source draft are flagged. **Open a copy in the editor** gives the instructor an independent project. Reading a file leaves the instructor’s guided progress untouched.

If your instructor returns a copy with feedback, import it with **Resume from file**. **Keep my work and add feedback** applies the note to your current circuits when the target is available. **Open returned work** replaces the local copy after confirmation. Export any newer work first. Use **Go to feedback** to return to the target, write **Your response**, and export again. Only the latest note and response travel with the file.

The file is suitable for discussion and practice. A student can edit the journal, prediction or hint count. Inspect the reasoning independently. For rostered work, private tests and archived grades, see [classroom assessment](assessment.md). For an unfamiliar transfer task and delayed follow-up, see the [field study](../../apps/forge/scripts/pilot/field/README.md).

## Continue into a 32-bit processor

After the computer runs, choose **Build a 32-bit RISC-V processor**. Eight copies of the four-bit adder now expose a carry input. The rail counts instances in the wider design while this lab is open. The guided computer remains available. Follow the [processor assignment](processor-lab.md) and [Verilog verification exercise](hdl-lab.md). A working ADD32 also becomes available to independent projects through **Build with my chips** and **Import chip**. See the [batch grading guide](computer-grading.md) for replay outside the browser.

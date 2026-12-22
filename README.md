# Bitloom

**Build and debug digital circuits in your browser.**

Open a Logisim file or start with a blank canvas. Flip a switch and follow the signal. If a result looks wrong, tell Bitloom what you expected. On small circuits it can suggest a gate swap and check every other result before you apply it.

[![One circuit stays in view as Bitloom tests both switches, suggests a replacement gate, and exports a working Logisim file.](docs/media/preview.gif)](docs/media/bitloom.mp4?raw=true)

[Watch the 29-second demo with sound](docs/media/bitloom.mp4?raw=true) · [Try the same file](#try-the-same-file) · [Build a chip](#build-your-first-chip) · [Explore a processor](#why-did-the-pipeline-stop) · [Use it offline](#take-it-to-class)

## Run locally

With Node.js 22 or newer and pnpm 11.10.0, run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev:forge
```

Open [Bitloom](http://127.0.0.1:5180/). The experiment links below open real, editable circuits on your local server.

## Try the same file

In [light.circ](docs/examples/light.circ), either switch turns the light on. Turn both on and it goes dark. We want the light to stay on whenever at least one switch is on.

1. From [Home](http://127.0.0.1:5180/#/), choose **Open file** and select `docs/examples/light.circ`. Review the conversion notes and choose **Open circuit**.
2. In **Truth table**, select the last row. Both switches are 1 and **Light** is 0.
3. Choose **Try Light = 1**. Bitloom checks every row before suggesting **XOR → OR**. XOR needs exactly one switch on. OR allows both.
4. Choose **Apply XOR → OR**, then **Play all rows**. Only the last result changes. Use **Undo** to go back or **⋯ → Export Logisim .circ** to save a copy.

![The imported circuit with both switches on. Bitloom previews a gate replacement and confirms the other results stay the same.](docs/media/gate-preview.png)

Gate suggestions work on small combinational circuits with up to three switches and two single-bit outputs. Bitloom tries one unlocked gate on the main sheet at a time. It offers a change only when every other output value stays the same across all input combinations.

## Build your first chip

Open the [half adder](http://127.0.0.1:5180/#/starter) and flip **B**. Both switches are on. Why does **Sum** turn off? The circuit writes two in binary as `10`. **Carry** holds the 1 and **Sum** holds the 0. Switch to **3D** and rotate the board to follow the same wires.

| Trace the signal | Rotate the same circuit |
| --- | --- |
| ![A and B are on. The XOR output is zero and the AND output is one.](docs/media/half-adder.png) | ![The same two switches, gates and outputs on the interactive 3D board.](docs/media/board.png) |

Back in **2D**, choose **Make chip** and name it `ADD`. Choose **Repeat ×4** to place three more copies. Double-click the wired copy to open it. Each copy has its own signals, and editing the design updates all four.

| One reusable chip | Inside the wired copy |
| --- | --- |
| ![The ADD chip connected to the original switches and lights.](docs/media/adder-chip.png) | ![Inside ADD, both inputs are high, Sum is zero and Carry is one.](docs/media/inside-adder.png) |

## Compare 32 processors

The [32-core example](http://127.0.0.1:5180/#/cores/32) uses the same idea on a larger scale. Each copy of the processor runs the same program with its own memory. The example flips one bit in the last copy’s memory.

Choose **Find first difference**. Bitloom rewinds to cycle 53, when Core 32 read **9** from memory while the other cores read **8**. Choose **Restore RAM[0] to 8 and retry** to see the results agree.

![All 32 cores at cycle 53. The highlighted memory output on Core 32 is 9, and the comparison panel shows the expected 8.](docs/media/compare-cores.png)

## Can you fix 1 + 1 = 3?

The [broken calculator](http://127.0.0.1:5180/#/repair) gets three of its four sums right. Try each input pair. Which gate should light up when exactly one input is on?

![The calculator shows 1 + 1 = 3. The live Sum and Carry wires explain where the extra one came from.](docs/media/calculator.png)

## Why did the pipeline stop?

Open the [five-stage MIPS pipeline](http://127.0.0.1:5180/#/pipeline). At cycle 52, `addu` needs a value that `lw` is still loading. Press **Step**. Watch which stages wait, then find the first cycle where Execute can use the value.

![The MIPS pipeline at cycle 52, with Decode waiting for register $t2 and the stall marked in the timing trace.](docs/media/pipeline.png)

Try changing the hardware while keeping the program constant. Does a deeper pipeline finish in fewer cycles? How much time does a cache miss cost?

| [Change the pipeline](http://127.0.0.1:5180/#/hybrid) | [Change memory timing](http://127.0.0.1:5180/#/riscv) |
| --- | --- |
| ![Eight stages with three extra fetch buffers and a comparison of cycle counts.](docs/media/hybrid.png) | ![RV32I pipeline waiting for RAM, with a data cache miss and response cycle shown below.](docs/media/cache.png) |
| Try five through eight stages. Compare the cost of flushing a taken branch. | Change cache size or RAM latency. Step through a miss and watch the response arrive. |

The [RV32I lab](apps/forge/docs/riscv-lab.md) covers all 40 base instructions. Try [tracing a recursive call](http://127.0.0.1:5180/#/rvstack) or change a signed byte load to an unsigned one. The timing models are configurable teaching examples.

## Two cores increment a counter. Why is it still one?

In the [shared-memory lab](http://127.0.0.1:5180/#/duo), both cores run the same three instructions.

```asm
lw   t0, 0(zero)
addi t0, t0, 1
sw   t0, 0(zero)
```

![Two RV32I cores with private L1 caches, shared RAM, and a timeline of four memory accesses. The debugger shows one instead of two.](docs/media/dual-core.png)

Select the load at cycle **20**. Core B reads zero. Core A writes one at **23**, but B still has zero in its register. When B stores its result at **30**, it writes one again. Choose **Take turns** and compare the two timelines.

Curious why B waited for RAM? Open **Hardware → Bus arbiter → Choose core**. The decision is a circuit you can edit.

| Who owns the bus? | Who wins a tie? |
| --- | --- |
| ![The arbiter splits the selection and hold decisions into two reusable chips.](docs/media/arbiter.png) | ![Inside Choose core, gates and the Next register set the priority.](docs/media/priority.png) |

[Try a stale cache, a lock or a shared word →](apps/forge/docs/dual-core.md)

## Trace a GPU output

Open [MIPS with a vector GPU](http://127.0.0.1:5180/#/computer/256) and select **(7, 8)** in the recorded frame. Select **AND gate** in the pixel trace. The color reaches the gate, but a zero on the mask wire blocks it.

| The whole computer | Inside the selected lane |
| --- | --- |
| ![The MIPS computer and its 256-lane GPU. The pixel debugger has found one wrong pixel.](docs/media/gpu.png) | ![Inside lane 135 the selected AND gate receives color 5 and mask 0, so its output is black.](docs/media/pixel-circuit.png) |

Click **← Pixel (7, 8)** above the circuit to return. Choose **Fix bit 7 in the CPU program**. The zero becomes a one, the gap fills in, and the debugger reports **256 match**.

[Switch to RISC-V](http://127.0.0.1:5180/#/rvgpu/64) and compare 16, 64 and 256 lanes. Or [write a four-instruction shader](apps/forge/docs/pixel-computer.md) and see which pixels change.

| [Draw with XOR](http://127.0.0.1:5180/#/graphics) | [Build the handheld](http://127.0.0.1:5180/#/machine) |
| --- | --- |
| ![Coordinate signals feed an XOR circuit that draws a multicolor pattern.](docs/media/shader.png) | ![Bitloom handheld with Pixel Run, Bit Art, Logic Loops and Signal Crew cartridges.](docs/media/console.png) |

## Take it to class

Open **All chapters** on the handheld to explore 84 puzzles across 13 chapters. In [Teach](http://127.0.0.1:5180/#/teach), try a half adder with a class, then bring the same inputs into the editor.

![A motherboard map of 13 chapters, from the first logic gate to CPU, memory and GPU circuits.](docs/media/motherboard.png)

For a single offline copy, run `pnpm --dir apps/forge build:portable` and share **`apps/forge/dist-portable/Bitloom.html`**. Open it directly in a desktop browser. Use **Saves → Export all progress** before moving the file or changing browsers. Online collaboration requires a server.

**Coming from Logisim?** Choose **Open file** and select a `.circ` project. Review the conversion notes and check your outputs. Bitloom redraws wires and reports unsupported components. The [dual-core comparison](apps/forge/docs/dual-core-comparison.md) records 16,984 matching output values across six workloads in Logisim Evolution 4.1.0. It covers those circuits and programs.

## Development

| Command | Purpose |
| --- | --- |
| `pnpm build:forge` | Build the browser app in `apps/forge/dist` |
| `pnpm test:forge` | Run the editor and simulator tests |
| `pnpm lint` | Check dependencies, lint and type-check the workspace |
| `pnpm --dir apps/forge exec playwright install chromium` | Install the browser used by the offline and UI tests |
| `pnpm --dir apps/forge smoke:portable` | Exercise the single-file build without a network connection |

The editor in this tour lives in [apps/forge](apps/forge). [apps/web](apps/web) contains a separate SolidJS studio with its own project model and KiCad exchange. The 3D board above is a teaching view. [apps/desktop](apps/desktop) contains the Electron shell. Existing package names and save keys retain their original identifiers for compatibility.

[Design notes](apps/forge/DESIGN.md) · [Desktop playtest](apps/desktop/MACHINE_PLAYTEST.md) · [Simulator measurements](apps/forge/docs/clocked-simulation.md) · [Classroom study kit](apps/forge/scripts/pilot/README.md) · [MIT license](LICENSE)

# Bitloom

**From a single bit to your own GPU.**

Bitloom is a digital circuit editor and simulator that runs in your browser. Wire up gates, turn a circuit into a reusable chip, then step through a processor one clock cycle at a time. You can follow a missing pixel all the way back to the instruction that wrote it.

[![Bitloom in motion. Fix a calculator, flip a switch, rotate the circuit in 3D and follow an instruction to a GPU pixel.](docs/media/preview.gif)](docs/media/bitloom.mp4?raw=true)

[Watch the 30-second film with sound](docs/media/bitloom.mp4?raw=true) · [Run locally](#run-locally) · [Try the processor labs](#why-did-the-pipeline-stop) · [Use it offline](#take-it-to-class)

## Run locally

With Node.js 22 or newer and pnpm 11.10.0, run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev:forge
```

Open [Bitloom](http://127.0.0.1:5180/). The experiment links below open real, editable circuits on your local server.

## Can you fix 1 + 1 = 3?

The [broken calculator](http://127.0.0.1:5180/#/repair) gets three of its four sums right. Try each input pair. Which gate should light up when exactly one input is on?

![The calculator shows 1 + 1 = 3. The live Sum and Carry wires explain where the extra one came from.](docs/media/calculator.png)

Now open the [half adder](http://127.0.0.1:5180/#/starter) and flip **B**. Follow the green wire from the switch to **Carry**. Change to **3D** and rotate the board. Your inputs stay put.

| Trace the signal | Rotate the same circuit |
| --- | --- |
| ![A and B are on. The XOR output is zero and the AND output is one.](docs/media/half-adder.png) | ![The same two switches, gates and outputs on the interactive 3D board.](docs/media/board.png) |

Choose **Make chip** to reuse the adder. Each copy has its own signals. Edit the shared definition to change every copy.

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

## Find the missing pixel

Connect a processor to a vector GPU. In the [MIPS version](http://127.0.0.1:5180/#/computer/256), pixel **(7, 8)** is missing. The shader computed the right color. Follow the mask wire back through the cache to the CPU store, fix bit 7 and render again.

![A RISC-V CPU drives shared memory, a 64-lane GPU and a display. The pixel debugger traces the selected sprite pixel to a CPU instruction.](docs/media/gpu.png)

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

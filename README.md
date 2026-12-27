# Bitloom

**Digital circuit editor and simulator for the browser.**

Bitloom simulates your circuit as you wire it. Test input combinations with a live truth table, turn selected gates into reusable chips, and inspect the same circuit in 2D or 3D.

[![Bitloom’s editor showing a half adder being wired, tested with all four input combinations, and packaged as a reusable ADD chip. Switching an input on the 3D board changes the outputs.](docs/media/preview.gif)](docs/media/bitloom.mp4?raw=true)

[Watch the product demo · 40 seconds](docs/media/bitloom.mp4?raw=true) · [Run locally](#run-locally) · [Offline edition](#offline-edition)

## Run locally

From the repository root, with Node.js 22 or newer and pnpm 11.10.0 installed, run

```sh
pnpm install --frozen-lockfile
pnpm dev:forge
```

[Build a computer](http://127.0.0.1:5180/#/path) starts with a NAND gate. Wire a missing input, turn your circuit into a chip and use it again in the next design. Nine stages lead to a four-bit machine that runs your own ADD and XOR programs. Editing that first gate changes all eight copies inside the finished computer.

Then take your adder into the [32-bit processor lab](docs/forge/processor-lab.md). Connect eight slices, [verify the generated Verilog](docs/forge/hdl-lab.md), install the adder in a pipelined RISC-V teaching core and trace the same loop at two cache sizes. The [instructor guide](docs/forge/processor-instructor.md) includes a marking guide and a separate [branch design assignment](docs/forge/alu32-transfer.md).

In the [RISC-V forwarding lab](docs/forge/forwarding-instructor.md), students use that same adder, design the forwarding control for both operands, and write a diagnostic program that exposes two pipeline faults. Teach replays the program, scores eight checks and lets staff return feedback on the trace.

For offline distribution, run `pnpm --dir apps/forge pack:course` with Node 22+, pnpm, zip, unzip, Java 21+ and `LOGISIM_JAR` pointing at the pinned Logisim-evolution 4.1.0 JAR used by the comparison studies. The output in `apps/forge/dist-portable/` includes the standalone app, four student ZIPs and a staff-only teaching kit with grading tools. Start beginners with `Bitloom-First-Lab.zip` and the [50-minute teaching plan](docs/forge/first-lab.md). Staff can practice with four example submissions in the kit. The processor starter supplies the introductory solutions. The forwarding starter also supplies ADD32. Release each only after the corresponding assignments close.

**Learn** resumes the machine. **Build with my chips** brings the working definitions into a blank design. **Export work** moves the project between devices. In **Teach**, instructors can [review up to 200 files locally](docs/forge/computer-grading.md), inspect signals, download scores and return feedback on a specific stage. See the [guided lab](docs/forge/computer-path.md) and [classroom assessment guide](docs/forge/assessment.md).

[Home](http://127.0.0.1:5180/#/) lists your projects and examples. The links below use your local server. Each example opens a fresh copy that saves in this browser when you start editing.

| Examples | In the editor |
| --- | --- |
| [Half adder](http://127.0.0.1:5180/#/example/half-adder) | The completed circuit from the demo. **Play all rows** runs all four input combinations. |
| [One bit of memory](http://127.0.0.1:5180/#/example/one-bit) | Two NOR gates form a latch. **Set** stores 1 and **Clear** stores 0. The initial X means the value is unknown. |
| [Light chaser](http://127.0.0.1:5180/#/example/scanner) | One tick lights the next lamp. **Step** advances the counter by one. |
| [Pixel patterns](http://127.0.0.1:5180/#/example/gpu) | **Colour gate** in the pixel inspector switches between AND, OR and XOR. Each gate combines the same coordinates into a different pattern. |
| [Star Catch](http://127.0.0.1:5180/#/catch) | The arrow keys steer the ship. A MIPS processor reads each move and a vector GPU draws the next frame. |

## One circuit, two views

With both inputs on, the [half adder](http://127.0.0.1:5180/#/example/half-adder) computes 1 + 1. **Carry** is 1 and **Sum** is 0, giving 10 in binary. The schematic and the 3D board share the same inputs and outputs.

| Trace the signal | Rotate the same circuit |
| --- | --- |
| ![A and B are on. The XOR output is zero and the AND output is one.](docs/media/half-adder.png) | ![The same two switches, gates and outputs on the interactive 3D board.](docs/media/board.png) |

## Reusable chips

**Make chip** turns the selected gates into a component with its own pins. Every copy carries its own signals. An edit to the design updates all the copies together.

| One reusable chip | Inside the wired copy |
| --- | --- |
| ![The ADD chip connected to the original switches and lights.](docs/media/adder-chip.png) | ![Inside ADD, both inputs are high, Sum is zero and Carry is one.](docs/media/inside-adder.png) |

The [four-bit ALU](http://127.0.0.1:5180/#/example/alu) uses four copies of a one-bit adder. You can follow a carry from one cell to the next, all the way down to the five gates inside a cell.

## Circuits that draw

The [XOR shader](http://127.0.0.1:5180/#/example/gpu) turns two coordinates into a color. Swap a gate and the pattern changes as the scanner sweeps the display.

| [Graphics circuit](http://127.0.0.1:5180/#/graphics) | [Handheld console](http://127.0.0.1:5180/#/machine) |
| --- | --- |
| ![Coordinate signals feed an XOR circuit that draws a multicolor pattern.](docs/media/shader.png) | ![Bitloom handheld with Pixel Run, Bit Art, Logic Loops and Signal Crew cartridges.](docs/media/console.png) |

## Pipelines and memory

Open [Mini MIPS](http://127.0.0.1:5180/#/mips) and select **Pipeline**. Run the same loop with **Forwarding** off and on. The five-stage timing model goes from 44 cycles to 32. Select a **Wait** cell on instruction **#3** with forwarding off to see which register holds up the add. **Inspect in circuit** replays the instruction on the single-cycle CPU.

The [MIPS pipeline](http://127.0.0.1:5180/#/pipeline) shows which instruction occupies each stage. At cycle 52, an addition is waiting for a load to finish. The timing trace marks the wait and the register involved.

![The MIPS pipeline at cycle 52, with Decode waiting for register $t2 and the stall marked in the timing trace.](docs/media/pipeline.png)

| [Five to eight stages](http://127.0.0.1:5180/#/hybrid) | [Cache and RAM timing](http://127.0.0.1:5180/#/riscv) |
| --- | --- |
| ![Eight stages with three extra fetch buffers and a comparison of cycle counts.](docs/media/hybrid.png) | ![RV32I pipeline waiting for RAM, with a data cache miss and response cycle shown below.](docs/media/cache.png) |

[Debug a RISC-V CPU](http://127.0.0.1:5180/#/rvdebug). Trace an incorrect register value to two passes through the same loop, restore forwarding, then run seven programs against the edited hardware.

The [RV32I simulator](apps/forge/docs/riscv-lab.md) covers all 40 base instructions. You can change cache size or RAM latency and replay the same program. The timing models are configurable teaching examples.

## Shared memory

In the [dual-core circuit](http://127.0.0.1:5180/#/duo), both CPUs read zero before either one writes back. The timeline shows two writes of one. The second write overwrites the first.

![Two RV32I cores with private L1 caches, shared RAM, and a timeline of four memory accesses. The debugger shows one instead of two.](docs/media/dual-core.png)

The bus arbiter decides which CPU gets access to memory. Its priority logic is an editable circuit.

| Bus arbiter | Priority register |
| --- | --- |
| ![The arbiter splits the selection and hold decisions into two reusable chips.](docs/media/arbiter.png) | ![Inside Choose core, gates and the Next register set the priority.](docs/media/priority.png) |

[Shared memory, caches and locks](apps/forge/docs/dual-core.md) · [Compare 32 cores](http://127.0.0.1:5180/#/cores/32)

## A CPU and a GPU on the same canvas

A [MIPS](http://127.0.0.1:5180/#/computer/256) or [RISC-V](http://127.0.0.1:5180/#/rvgpu/64) processor drives a vector GPU with 16, 64 or 256 lanes. Both processors share 1 KiB of RAM. Click either clock line to compare the two signals. The GPU clock completes one cycle for every two CPU cycles.

Click a cable to see its individual wires, or choose **Show all wires** in the Lab. On your own chips, give related pins the same **Group** in the package editor. When the entire group runs straight to one component, the editor shows a single named cable.

The MIPS example draws a waveform with one missing sample. Select the gap and choose **Follow row 8 to RAM** to see the CPU write the mask. **Follow pixel to display** shows what reaches the screen.

| The whole computer | Inside the selected lane |
| --- | --- |
| ![The pixel debugger highlights a gap in the waveform drawn by the 256-lane GPU.](docs/media/gpu.png) | ![Inside lane 135 the selected AND gate receives cyan (3) and mask 0, so its output is black.](docs/media/pixel-circuit.png) |

## Offline edition

Run `pnpm --dir apps/forge build:portable` to create **`apps/forge/dist-portable/Bitloom.html`**. Open it directly in a desktop browser. Use **Saves → Export all progress** before moving the file or changing browsers. Online collaboration requires a server.

[Teach](http://127.0.0.1:5180/#/teach) includes classroom activities. The [handheld](http://127.0.0.1:5180/#/machine) includes 84 optional puzzles across 13 chapters.

![A motherboard map of 13 chapters, from the first logic gate to CPU, memory and GPU circuits.](docs/media/motherboard.png)

## Files

Bitloom saves projects locally. **Open file** can also import [`.circ` files](docs/examples/light.circ). The importer redraws wires and lists unsupported components for review. Export is available from the editor menu.

Try [half-adder.circ](docs/examples/half-adder.circ?raw=true). Connect **AND** to **Carry**, then click **Play all rows**. Carry lights only when both inputs are on. Choose **More → Export Logisim .circ** to take the circuit back to Logisim. In a round-trip test, Bitloom and Logisim-evolution 4.1.0 produced the same Sum and Carry values for all four inputs.

## Development

| Command | Purpose |
| --- | --- |
| `pnpm build:forge` | Build the browser app in `apps/forge/dist` |
| `pnpm test:forge` | Run the editor and simulator tests |
| `pnpm lint` | Check dependencies, lint and type-check the workspace |
| `pnpm --dir apps/forge exec playwright install chromium` | Install the browser used by the offline and UI tests |
| `pnpm --dir apps/forge smoke:portable` | Exercise the single-file build without a network connection |

The browser editor lives in [apps/forge](apps/forge). [apps/web](apps/web) contains a separate SolidJS studio with its own project model and KiCad exchange. The 3D board above is a teaching view. [apps/desktop](apps/desktop) contains the Electron shell. Existing package names and save keys retain their original identifiers for compatibility.

[Design notes](apps/forge/DESIGN.md) · [Desktop playtest](apps/desktop/MACHINE_PLAYTEST.md) · [Simulator measurements](apps/forge/docs/clocked-simulation.md) · [Teaching guide](docs/forge/teaching-and-collaboration.md) · [Classroom study kit](apps/forge/scripts/pilot/README.md) · [Engineering review](docs/forge/engineering-review.md) · [MIT license](LICENSE)

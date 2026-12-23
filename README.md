# Bitloom

**Build a CPU. See where the cycles go.**

Bitloom is a digital circuit editor and simulator that runs in your browser. Wire up gates, turn them into reusable chips, and follow an instruction through a processor you can take apart.

How many cycles does it take to add five numbers? The Mini MIPS example takes **44 cycles** in a five-stage pipeline with forwarding off. Turn forwarding on and the same program takes **32**. The timing diagram shows which instructions were waiting and where their inputs came from.

[![A MIPS loop sums five numbers. Forwarding moves the first dependent add from cycle 7 to cycle 5. The full program saves 12 cycles, and the circuit shows the final sum of 15 before rotating into 3D.](docs/media/preview.gif)](docs/media/bitloom.mp4?raw=true)

[Watch with sound · 40 seconds](docs/media/bitloom.mp4?raw=true) · [Run locally](#run-locally) · [Offline edition](#offline-edition)

## Reproduce the 12-cycle difference

1. [Run Bitloom locally](#run-locally), open [Mini MIPS](http://127.0.0.1:5180/#/mips), and select **Pipeline**.
2. Turn **Forwarding** off. Select a **Wait** cell on instruction **#3**. The add needs `$t1` from instruction **#2**. It waits for the register write in cycle 6 and executes in cycle 7.
3. Turn **Forwarding** on. The CPU can send the result directly to the next instruction, so the add executes in cycle 5. Across the program, all 12 stall cycles disappear.
4. Select instruction **#15**, then **Inspect in circuit**. Look for `14 + 1 = 15` in Execute. Switch to **3D** to rotate the board.

**Pipeline** models timing for the program. **Inspect in circuit** replays the selected instruction on the single-cycle Mini MIPS circuit. To edit the pipeline hardware itself, open [Pipelined MIPS](http://127.0.0.1:5180/#/pipeline).

## Run locally

From the repository root, with Node.js 22 or newer and pnpm 11.10.0 installed, run

```sh
pnpm install --frozen-lockfile
pnpm dev:forge
```

[Open Bitloom](http://127.0.0.1:5180/#/). The links below use your local server. Each example opens a fresh copy that saves in this browser when you start editing.

| Examples | In the editor |
| --- | --- |
| [Light chaser](http://127.0.0.1:5180/#/example/scanner) | One tick lights the next lamp. **Step** advances the counter by one. |
| [Pixel patterns](http://127.0.0.1:5180/#/example/gpu) | **Colour gate** in the pixel inspector switches between AND, OR and XOR. Each gate combines the same coordinates into a different pattern. |
| [Star Catch](http://127.0.0.1:5180/#/catch) | The arrow keys steer the ship. A MIPS processor reads each move and a vector GPU draws the next frame. |

## One circuit, two views

With both switches on, the [half adder](http://127.0.0.1:5180/#/starter) adds one and one. The two lights show the same number in binary. Switch between the schematic and the 3D board and the inputs stay where you left them.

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

The [MIPS pipeline](http://127.0.0.1:5180/#/pipeline) shows which instruction occupies each stage. At cycle 52, an addition is waiting for a load to finish. The timing trace marks the wait and the register involved.

![The MIPS pipeline at cycle 52, with Decode waiting for register $t2 and the stall marked in the timing trace.](docs/media/pipeline.png)

| [Five to eight stages](http://127.0.0.1:5180/#/hybrid) | [Cache and RAM timing](http://127.0.0.1:5180/#/riscv) |
| --- | --- |
| ![Eight stages with three extra fetch buffers and a comparison of cycle counts.](docs/media/hybrid.png) | ![RV32I pipeline waiting for RAM, with a data cache miss and response cycle shown below.](docs/media/cache.png) |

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

A [MIPS](http://127.0.0.1:5180/#/computer/256) or [RISC-V](http://127.0.0.1:5180/#/rvgpu/64) processor drives a vector GPU with 16, 64 or 256 lanes. Selecting a pixel in a recorded frame brings up the lane, mask and gates that produced its color.

| The whole computer | Inside the selected lane |
| --- | --- |
| ![The MIPS computer and its 256-lane GPU. The pixel debugger has found one wrong pixel.](docs/media/gpu.png) | ![Inside lane 135 the selected AND gate receives color 5 and mask 0, so its output is black.](docs/media/pixel-circuit.png) |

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

[Design notes](apps/forge/DESIGN.md) · [Desktop playtest](apps/desktop/MACHINE_PLAYTEST.md) · [Simulator measurements](apps/forge/docs/clocked-simulation.md) · [Classroom study kit](apps/forge/scripts/pilot/README.md) · [MIT license](LICENSE)

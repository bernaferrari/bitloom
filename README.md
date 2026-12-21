# Logigood

**Build a circuit and watch the signals change as you flip a switch.**

Your first visit opens an editable half adder. Turn on **B** to see why 1 + 1 becomes 10 in binary. Use **New circuit** to start from scratch or **Fix the calculator** to try the first repair.

Logigood is a handheld console you learn to build. Fix the adder, wire up the power switch and make an inverter. When you press A in Pixel Run, your inverter flips the bit that opens gates in the game.

![Logigood showing the broken calculator, first repair and four game cartridges](docs/design/console-learn.png)

[Local play](#play-locally) · [Offline classroom copy](#one-file-for-a-classroom) · [Mac playtest](apps/desktop/MACHINE_PLAYTEST.md) · [New player observations](docs/design/console-playtest.md)

## Inside the console

- **Learn** takes you from a first repair through 84 circuit puzzles in 13 chapters. Save a working chip and use it in later designs. The assembly lab adds nine programming puzzles. When jumping ahead, follow the chip links to build missing parts and return. Preview a shader’s target on the handheld with A and B, then inspect your actual pixels on the test bench.
- **Build** returns to your circuit or opens a working half adder. Click an output to follow the signal through the gates. For small combinational circuits, try a row in the live truth table or use the suggested input change and undo it with **Restore inputs**.
- **Teach** lets you try the half adder with a class, open a Logisim file or start an activity. **Edit this circuit** carries the current switch values into the editor.
- **Test bench** shows the inputs, outputs and expected behavior of your saved circuits. Step through the test cases or CPU instructions. Draw your own four-case target and turn it into a circuit challenge.
- **Play** puts those ideas to work in Pixel Run. Slide through eight boards, flip a bit to pass a gate, undo a move or draw a new board and send it to a friend. The editor checks that every charge can be collected in one run. Pick a board from the strip below the handheld. Hint suggests one move from your current position. A star marks a shortest route.

**All chapters** flips the console over. Each chip is a chapter and each lit pin marks a circuit you finished. Select the GPU to see how the sky, sun and pyramid combine. Tap a pixel on the handheld to read its coordinates and color.

![The 13 chapters of the motherboard with the GPU selected](docs/design/console-motherboard.png)

**Designs** lets you name up to four versions of a puzzle, compare their wiring with the installed chip and restore an earlier attempt. Undo once to reverse a restore. A completed design can be compared with a reference circuit. The game reports ROM and RAM bits separately from the gate count.

### Open a Logisim circuit

Choose **Open file** and select a `.circ` file. Review conversion notes before opening the copy. Logigood preserves supported gates, individual inverted inputs, editable text and supported multiplexers with enable pins. It redraws wires. Check output values before sharing a converted assignment. You can inspect an incomplete copy. The grader rejects the original file if conversion errors remain.

Use **More → Export Logisim .circ** to send a supported circuit back. For the independent simulator checks, set `LOGISIM_JAR` to the Logisim-evolution 4.1.0 all-in-one JAR and run `pnpm --dir apps/forge exec vitest run src/interop/logisim` with Java 21 or newer. The suite verifies the JAR digest before executing it.

### Paint with logic gates

Open [Bit Art](http://127.0.0.1:5180/#/machine/art) from Play. Hover or tap a square to follow it across both pictures, the result and the target. On the first board, try **OR** to light every square that appears in either picture. Switch to **AND** to keep only the overlap.

![The same pixel selected in both inputs, the green result and the gold target](docs/design/bit-art.png)

![Changing OR to AND leaves the heart](docs/design/bit-art-solved.png)

Select **Inspect circuit** to take the current pixel into the editor. After solving a picture, choose **Wire the picture** to try a copy with one missing wire. Connect the last gate to Y and watch the live result fill in.

Collect 12 pictures by matching all 64 pixels. Later puzzles chain up to four gates. Select a slot to inspect its inputs and intermediate result. **Find a mismatch** locates a pixel that still needs work. **Hint** suggests one gate while preserving as many of your choices as possible. The console uses your working AND, OR, XOR and A − B circuits when available. Your collection and drafts stay on this device.

[Make a picture puzzle](docs/design/bit-art-maker.md), share the puzzle code or follow a pixel through the circuit in 3D.

### Hear a logic gate

Choose **Logic Loops**. Switch from OR to AND and listen for the missing beats. Match 12 drum patterns, draw your own beats and turn them into a Mini-Beta program. [Remix a loop and export a WAV](docs/design/logic-loops.md).

![The drum machine showing the gate inputs, output and target](docs/design/logic-loops.png)

### Program the handheld

Build NOT and choose **Play Pixel Run**. On your first visit with this chip, the console jumps to board 4 so you can try the gates. Press A and watch your circuit flip the bit.

After a few moves, select **Turn my moves into code**. You can change a number, run the program, and watch the robot take a different route. Undo removes a move from the recording. A recording fits up to 63 moves and stays separate from your saved assembly drafts. Copy any edits you want to keep before changing the route or leaving Play.

Open **Play → Program Pixel Run** on board 1 and run the example. Click a direction to insert a move before HALT. Each `OUT` sends a move to the robot. Rewind to an instruction, then step forward and watch the screen. Choose a different board to write a new solution. Each board keeps its own local draft. CPU victories are recorded separately from manual runs. **Best program** recalls the solution that reached the final charge in the fewest executed instructions.

| Output | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Action | Up | Right | Down | Left | Flip bit | Undo |

The built-in Mini-Beta runs programs immediately. Once you build your own CPU, you can run the same code on that circuit and compare its behavior. Programs have a 128-instruction budget and no external inputs. The CPU sends control commands. The host renders the board and handles the game rules.

![Inspecting a move before converting a winning route to assembly](docs/design/pixel-to-code.png)

**Daily run** offers a different board each UTC day and the previous six days. Play by hand or use code. Both scores stay separate from the eight regular boards. Share the board by link in a browser or with a 45-digit cartridge code offline.

### Give three robots one program

[Signal Crew](docs/design/signal-crew.md) sends the same program to three robots with different inputs. Learn to trace each robot, then write the last three programs from scratch. The twelve missions check 144 boards and keep separate records for code size and execution speed. The [Mini-Beta tour](docs/design/mini-beta-tour.md) connects those instructions to the CPU circuits.

![Three robots executing one program on different boards](docs/design/signal-crew-mirror.png)

## Play locally

Use Node.js 22 or newer and pnpm 11.10.0. From the repository root, run

```sh
pnpm install
pnpm dev:forge
```

Open [My console](http://127.0.0.1:5180/#/machine) while the server is running. Or go straight to the [calculator](http://127.0.0.1:5180/#/repair), [test bench](http://127.0.0.1:5180/#/machine/test) or [Pixel Run](http://127.0.0.1:5180/#/machine/play).

Use the on-screen controls or the arrow keys. Z and X press A and B. The console also reads a standard gamepad. The circuit editor uses a pointer or touch.

For offline play, see the [desktop playtest build](apps/desktop/MACHINE_PLAYTEST.md). Browser and desktop saves are separate.

- **Send puzzle** copies a link to the original broken calculator. **Share repair** lets a friend step through your gate changes. A localhost link only works on a machine running the app at that address.
- **Open in editor** brings the same circuit and inputs into the workbench. Toggle switches, draw wires or explore the gates in 3D.
- [Start with a working half adder](http://127.0.0.1:5180/#/starter) or [browse projects](http://127.0.0.1:5180/#/). The starter becomes a saved local project after your first document edit. Use **More → Recent projects** to find your work.

### One file for a classroom

After installing the workspace dependencies, run these commands from the repository root.

```sh
pnpm --dir apps/forge build:portable
pnpm --dir apps/forge smoke:portable
```

The second command requires Playwright Chromium. Open `apps/forge/dist-portable/Logigood.html` directly in a modern desktop browser. The circuits, games, 3D view and audio run locally. Keep the file in one location. Browser storage for local files varies, so use **Saves → Export all progress** before moving to a different file, browser or device. The portable file uses system fonts. Online collaboration requires the hosted version.

## Development

The Logigood editor and exercises live in [apps/forge](apps/forge). Run `pnpm build:forge` for a static build in `apps/forge/dist`, `pnpm test:forge` for unit tests and `pnpm lint` for workspace checks. See the [student workbench test plan](docs/design/student-workbench.md) for suggested classroom trials.

The Solid Studio described below remains in `apps/web`, with a separate project/simulator
model and the verified physical-board/KiCad exchange. Forge's **Board preview** is a
generated teaching visualization. Connecting these models through verified logical ports,
package pins, and physical nets is capability work still ahead; camera switching is not
that conversion. [Forge's design direction](./apps/forge/DESIGN.md) records this boundary.

## Product architecture

| Pillar | Decision |
| --- | --- |
| Artifact | One versioned circuit project across every experience |
| Truth | One simulator contract for Play, Studio, Classroom, HDL, and FPGA paths |
| Experiences | Play, Studio, and Classroom use distinct presentation and permissions |
| World | One recursive workbench; hierarchy is the world |
| Workload | Living Device + a finite, transaction-backed Demand order |
| Automation | Make Chip: seal → stamp → revise definition |
| ISA | RISC‑V is the canonical programmable path |

The complete decision is recorded in [`docs/ADR/0004-one-core-three-experiences.md`](./docs/ADR/0004-one-core-three-experiences.md).

## Status (vertical slices)

| Milestone                         | Status                                                          |
| --------------------------------- | --------------------------------------------------------------- |
| M0 Foundation                     | done                                                            |
| M1 Editor core                    | done                                                            |
| M2 Simulator                      | done                                                            |
| M3 Collaboration                  | done (IDB + multi-tab)                                          |
| M4 History & Git export           | done (undo/versions/export)                                     |
| M5 Components P0+                 | partial (gates/IO/clock/led/reg + truth vectors)                |
| M6 HDL                            | done (Starlark IR + VHDL structural)                            |
| M7 AI agents                      | done (typed tools + proposal doc + permissions)                 |
| M8 Logisim compat                 | done (secure XML shell + classification; **parity incomplete**) |
| M9 Product experience redesign   | Play/Studio/Classroom vertical loop implemented; brand pending  |

## Locked stack

| Layer         | Choice                                         |
| ------------- | ---------------------------------------------- |
| Frontend      | TypeScript, SolidJS, Vite                      |
| Desktop       | Electron (capability-limited preload)          |
| Collaboration | Yjs + awareness + IndexedDB + BroadcastChannel |
| Simulator     | Clean-room Rust + WASM + JS engine             |
| Renderer      | Canvas 2D retained scene graph                 |
| AI            | `AgentRuntime` typed tools on proposal docs    |
| License       | MIT — no GPL Logisim-evolution code            |

## Solid Studio and Rust development

```bash
pnpm install
pnpm exec playwright install chromium  # once per machine for browser gates
pnpm check          # validate, typecheck, unit + rendered + critical browser tests, Rust, build
pnpm dev            # http://127.0.0.1:5173
cargo test -p simulator-core
pnpm build:wasm     # optional WASM package
```

## Monorepo

```text
apps/forge               Logigood editor and interactive exercises
apps/web                 SolidJS product: Play, Studio, Classroom
apps/desktop             Electron + Steam shell (brand rename pending)
packages/*               shared libraries (@signal-foundry/* scopes — rename deferred)
crates/*                 Rust simulator + Starlark
docs/                    Specs, ADRs, milestones, tickets
```

## Product principles

- Vertical slices with real states — not empty screens
- Tests ship with behavior (`pnpm check`)
- Play, Studio, and Classroom share one exact project and simulator contract
- Make Chip is the automation fantasy; finite demand exposes causal bottlenecks
- AI never edits raw project JSON / `.circ` under normal operation
- Nothing disappears silently on Logisim import (classified shell — **not** full Logisim-evolution parity)
- No dark-pattern engagement systems

## Release quality bar (honest)

Automated correctness is strong, but public-launch quality is not claimable from automation alone. The colliding product name, real Steam AppID, signing/notarization, hardware runs, and novice/educator studies remain external gates.

| Gate                       | Status                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| Lab coaches locale (pt-BR) | 38/38 + dock chips/status                                                                       |
| Foundry tips               | 61/61 missions                                                                                  |
| Stranger-quality contracts | via `pnpm steam:readiness` (**309+** pack)                                                      |
| Support FAQ                | **In-app** Home + Settings **collapsed** (Show answers); deep link `/#support` + depot markdown |
| gate1 / spine smoke        | `pnpm gate1:smoke` (**850+** contract files / **1545+** tests) · `pnpm spine:smoke`             |
| Steam AppID                | **0** until partner sets real ID                                                                |
| Signing / notarization     | not configured (`identity: null`)                                                               |
| Deck 2h + stranger N≥10    | human — templates in `apps/desktop/steam/`                                                      |

```bash
pnpm steam:ship-check    # gate1 + spine + deck stamp + readiness
pnpm deck:preflight      # pasteable stamp (not a Deck pass)
pnpm steam:appid <ID> --env   # real Steamworks AppID only
```

One-pager: [`apps/desktop/steam/SHIP_CHECKLIST.md`](./apps/desktop/steam/SHIP_CHECKLIST.md)  
Steam ops README: [`apps/desktop/steam/README.md`](./apps/desktop/steam/README.md)  
Quality bar: [`apps/web/docs/STEAM_MIT_QUALITY_BAR.md`](./apps/web/docs/STEAM_MIT_QUALITY_BAR.md)  
Stranger panel: [`apps/desktop/steam/STRANGER_PANEL.md`](./apps/desktop/steam/STRANGER_PANEL.md)  
Support FAQ (depot): [`apps/desktop/steam/SUPPORT_FAQ.md`](./apps/desktop/steam/SUPPORT_FAQ.md)

## License

MIT — see [LICENSE](./LICENSE).

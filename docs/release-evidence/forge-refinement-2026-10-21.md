# A machine that explains itself

This pass implements the six directions from the product review: consistent editing across dimensions, purposeful machine graphics, actual causal explanations, a picture-making continuation, engineering debugging and correctness, and an explicit first physical realization. Playable demonstrations make a machine easier to share and explore.

## Editing and visual design

The schematic and spatial editor share connected-selection movement and constrained wire-segment editing. Moving both endpoints carries their manual route; boundary connections remain attached. Spatial views support endpoint repair and segment dragging, with screen-space port acquisition, valid/mismatched/replacement previews, Escape rollback, and one Undo per completed gesture. Creating a part from an unfinished wire also commits the part and connection atomically.

Touch chip activation uses an explicit pointer-event gesture rather than requiring a browser-generated mouse double-click. Its regression retains trusted native touch input while blocking the compatibility `dblclick` path. The GPU browser test also uses an intentional rapid tap cadence: an earlier script sometimes spaced taps 665 ms apart, outside the defined 500 ms gesture window. Correcting that script is separate from making the touch path browser-independent.

The GPU's scanner and color machine carry explicit purpose metadata and distinct recessed raster/channel markings. Chip captions use the same collision policy as the schematic. Duplicate and oversized GPU instructions no longer inflate the slab. The decorative fake via in the logical board preview was removed: a physical layer transition must belong to the physical model.

Learning and demonstration cards sit below menus and contextual inspection. Shader guidance moves into the selected shader's Inspector, while other component inspection gets the canvas space. Local-original restore actions appear only when those saved projects exist on the current device.

Reduced-motion 2.5D/3D editor scenes stop doing layout, instance updates, and WebGL draws once settled. Actual input, simulation, selection, placement, camera, and resize changes wake them. OrbitControls damping still receives lightweight updates. Placement ghosts and held wire previews are static under reduced motion; ordinary motion and Workshop retain continuous animation.

On the measured small SwiftShader fixture, a settled pre-fix scene performed six redraws over 1,195 ms and a held invalid draft performed four over 1,427 ms. The revised native checks measure no settled redraws over one second, including keyboard selection with the pointer outside the canvas; a held draft allows one final pending draw. This is a bounded idle-work measurement, not a large-circuit frame-rate benchmark.

[Recorded render measurements](forge-render-demand-reference.json) cover desktop and touch in both spatial views.

## Explain a real change

The engine's optional recorder captures actual evaluations: canonical occurrence, human-readable path, tick, logical delta, inputs, output values before/after, and captured input causes. Producers are published only after a complete delta evaluates, so an evaluation cannot cite a future value from its own wave.

The buffer retains at most 512 events. Causes outside that history stay unavailable. Compilation invalidates net-index identities; opening another root stops recording. Captured explanations never rewind or drive the live simulator.

“Why this pixel?” separates framebuffer memory from currently arriving X/Y/C inputs. A selected address can use a retained actual write or explicitly capture its next write and pause. The write's ancestors are frozen synchronously before a fast clock can evict them. Unknown color, untouched black, and known written black remain distinct. Pixel selection supports pointer, arrow keys, and numeric coordinates.

Watch specifications persist per project and use exact root/instance/port identities. At most 12 signals and 240 observations are retained. Watched signals survive hierarchy navigation and show unavailable state after a target disappears. RAM inspection reads the selected occurrence's actual values and unknown masks; ROM inspection reads its configured words. Both use bounded pages and address navigation.

## A useful next activity

The first-pixel continuation saves the original before opening a separate GPU. The picture guide accepts an independent, ungraded prediction, changes the actual circuit, observes its actual frame, and leads into free creation. Equivalent circuits can qualify without matching a prescribed click sequence or gate name.

Completion requires known writes at all 256 addresses, including black. The milestone no longer substitutes half a colorful framebuffer for complete drawing. Optional optimization protects the original and compares the real machine against a captured, deterministic frame workload. Failed checks with captured input/output disagreements retain an actual counterexample; one-row input replay is offered only when the validator explicitly describes a combinational check.

See [picture activity evidence](forge-picture-activity.md).

## Correctness and export

Flip-flops, registers, counters, and RAM retain per-bit uncertainty instead of silently manufacturing known zeroes. Unknown clock/enable/reset/address behavior merges the relevant possible states. Initialization establishes nets without treating temporary startup X values as clock edges, then applies asynchronous clears to settled controls. Existing initialized teaching memory remains explicit zero.

Verilog export reports unsupported or malformed occurrences and blocks copying an incomplete result. Stable unique module/port names handle collisions and reserved words. The supported binary subset was independently compiled with Icarus; exhaustive adder vectors and hierarchical XOR vectors were compared with Forge's actual engine. This is not a synthesis or physical timing certification.

## A real package boundary

A root scalar two-input NAND can explicitly map to unit A of a TI SN74HC00N, using the [TI SCLS181H datasheet](https://www.ti.com/lit/ds/symlink/sn74hc00.pdf). Its test board exposes A/B/Y and has explicit 3.3 V, ground, 100 nF decoupling, grounded unused inputs, and unconnected unused outputs.

This pilot characterizes one gate. It does not silently convert the surrounding logical circuit into a PCB. Buses, extra inputs, and child occurrences are refused. The saved realization carries a source electrical signature; layout-only edits retain the mapping, electrical changes require review. Imported mappings must also match the pilot's package pins and supply/net roles.

The physical preview uses the existing millimetre board model, actual pads, plated holes, copper routes, and stackup. Top view and separated layers inspect that same geometry. The KiCad ZIP includes the board, project, rules, and logical-package provenance. Archive construction is shared with Studio and independent of browser APIs.

KiCad 10.0.6 reports zero violations and zero unconnected items for the generated NAND board. Native `pcbnew` readback independently confirms 21 pads, 19 track segments, 5 nets, every U1 pin/net assignment, and 0.8 mm plated drills. The established exchange gate now includes this board alongside its six existing fixtures and deliberate failure controls. All seven pass their expected checks.

Reproduce with an official KiCad CLI and a Python interpreter containing its matching `pcbnew`:

```sh
bun run scripts/check-kicad-board-exchange.mts \
  --cli /path/to/kicad-cli \
  --python /path/to/python-with-pcbnew \
  --out .local/forge-refinement-native
```

[Native exchange report](forge-refinement-native-reference.json) · [NAND pin readback](forge-nand-native-reference.json)

The footprint pads, capacitor selection, assembly fit, mask, and electrical behavior need review before fabrication. Export produces a board, not a KiCad schematic or analog simulation. Generic GPU bodies remain logic-machine representations rather than fabricated semiconductor packages.

## Share a working machine

An optional demonstration records from reset, up to 30 seconds, 512 clock edges, and 128 ordered steps. A link contains the circuit and bounded real input/clock sequence. Its recipient can Run, Inspect, or Make a copy. Ordinary circuit links continue to work. Editing invalidates the captured topology; manual machine interaction interrupts playback. Imported steps and input values are validated before scheduling work.

Replay preserves logical order and actual simulation behavior. It does not promise original wall-clock timing.

## Verification of the settled source

| Check | Result |
| --- | --- |
| Complete Forge unit/component suite | 135 files, 1,161 tests pass |
| Project-model suite and existing browser ZIP adapter golden tests | 69 and 3 tests pass |
| `pnpm lint` | Pass, including dependency audit, CSS registry, Oxlint, workspace checks and typechecks |
| Forge production build | Pass; existing large-chunk warnings remain |
| Native KiCad exchange gate | 7 fixtures pass their expected checks, including deliberate failure controls |
| Independent Verilog compilation/simulation | Supported primitives compile; 8 full-adder and 4 hierarchical XOR vectors match Forge |
| First-pixel, picture activity, actual pixel capture, playable sharing | 8 desktop/touch cases pass |
| GPU through all views, chip entry/return, editing and preserved live state | 2 desktop/touch cases pass |
| Physical NAND package preview/export | 2 desktop/touch cases pass |
| Explicit touch chip opening and multi-touch camera recovery | 4 cases pass; 1 existing desktop-only skip |
| Spatial editing, wire previews, reduced-motion rendering | 13/14 combined cases pass; the one missed click passes 3 subsequent clean repeats and remains tracked |

The production preview at `http://127.0.0.1:4173/` was rebuilt, reloaded, and visually inspected with a fresh GPU example in 3D. Its SCAN/RGB markings and complete XOR framebuffer are visible. Existing saved projects were retained.

![Refined three-stage GPU](images/forge-gpu-three-stage-3d-1440x900.png)

The integrated browser results below exercise the actual editor and simulator. Earlier timing failures were investigated rather than counted as passing: the GPU check now waits for actual complete writes, and idle rendering was measured and corrected before repeating spatial tests.

One desktop 3D Shift-click after Undo missed its intended component during the 14-case integrated run; the other 13 cases passed. Three diagnostic repeats passed and showed the correct canvas target, immediate part drag, additive selection, and a port more than 85 px away. This rules out the proposed port-magnet explanation for that click. Three subsequent clean, uninstrumented repeats also passed. No guessed interaction fix or artificial hover delay was added. The original failure is retained in `.local/render-demand-spatial-wires-final.log`; `sf-nj8.35` remains open until the intermittent miss has a demonstrated cause.

## Scope of the evidence

Automated checks establish correctness, persistence, interaction recovery, accessibility at tested sizes, and the declared export subset. They do not establish comparative superiority, novice learning outcomes, fabricated-board approval, professional-scale performance, or industrial GPU readiness. The open human-validation milestone remains necessary.

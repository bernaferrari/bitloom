# Product refinement — 4 October 2026

This pass changes both the workbench and what people can build with it. It follows the earlier usability and Score Machine passes. It does not establish that everyone will prefer this product, or that all Logisim workflows are available.

## Visual and interaction decisions

| Before | After | Why |
| --- | --- | --- |
| Multiple floating header cards, repeated Play/Score identity | Continuous document rail; Score progress and Test goal share the header | More room for the design and a clear place to test it |
| Saturated blue chrome, mixed surface and selection treatment | Slate surfaces, restrained amber actions/selection, green live signals | Actions and simulation values have distinct meanings |
| Dense palette tiles with small symbols | Larger circuit symbols, readable labels, quiet flat tiles and accurate active/drag states | Parts are easier to recognize and browse |
| Written gate names inside generic blocks | Conventional gate glyphs with written operation captions | Students can recognize symbols without losing the accessible name |
| Short clock/output labels ellipsized | CLK, RESET and Q labels stay readable at board scale | The circuit's purpose remains visible while wiring |
| Fit reserved the entire width above the clock dock | Wide screens use the clear area beside the dock; narrow screens keep the upper region | Parts stay larger while essential pins remain reachable |
| Clock setup, explanations, and empty trace controls always competed with the board | Compact Q/value readout and Step clock, with setup/help disclosed on demand | The next useful action is prominent |
| Extra tools could remove the live clock controls | Timing dock remains available while browsing tools | Exploring the interface does not interrupt the experiment |
| Score helper resembled the main testing/progression command | Explicit Test goal in the header; separate Build helper and Make Chip | Testing, assisted assembly, and reuse are distinguishable |
| Longer Portuguese control labels could overflow | Signal and action stack and wrap within touch-sized controls | The same layout works with translated text |
| Large Home headline, gradients, competing nested entry cards | Restrained typography, neutral ground, three clear mode cards under the hero | Users can compare the ways in without deciphering the layout |
| Home only demonstrated inversion | Inverter plus interactive four-bit counter, decimal/hex values, wrap/reset, retained switching progress | People can learn through an immediate experiment |
| Different handwritten menu shadow stacks and superseded CSS | Shared elevation tokens and consolidated canonical rules | Consistent depth, fewer conflicting rules, preserved delivery budgets |
| Object-tree selection zoomed a small part to 400% | Visible parts keep the camera; offscreen parts receive the smallest pan at the current zoom | Inspecting preserves the surrounding circuit; Frame remains an explicit action |
| Binary bus readings were cut into ambiguous prefixes | Compact exact hexadecimal readings for known values; explicit X/Z states | Arithmetic inputs and results remain readable on ordinary wire segments |

Help closes on Escape and outside interaction, with safe focus return. Reduced-motion and touch behavior remain part of the interface checks. Counter experiments have no automatic ticking animation. Make Chip serializes saves per project/sheet, waits for its child library before replacing the parent, and reports failures so people can retry. The timing dock retains 44-pixel controls inside its compact layout.

The intended future spatial view is another view of the same circuit. This pass keeps 2D as the default and concentrates on dependable wiring, selection, document loading, simulation feedback and reuse before adding another dimension.

## Capability delivered

- Seven real 8-bit arithmetic parts: multiply, integer divide, negate, shift left, logical shift right, signed shift right, and count ones. They are available in the parts palette and command palette, have distinct symbols and English/Portuguese copy, and persist as ordinary editable components.
- Arithmetic lowers into existing simulator primitives supported by both JavaScript and the current production WASM artifact. Divide by zero gives X; overflow wraps to eight bits; oversized shifts, sign extension, and four-state inputs are covered. HDL generation is checked; external synthesis is not claimed.
- Memory contents editing for ROM4, RAM8 and RAM16: addressed hex data, capacity validation, Logisim `v2.0 raw`/repeat imports, preview before Apply, keyboard Apply, export, discard, locked-state handling, and retained unapplied drafts when changing selection.
- Applying memory data uses the normal undoable document command and preserves component names. RAM seeds restore on simulation initialization; editing data deliberately restarts that initialization. This editor does not export a live RAM checkpoint.
- General scalar circuit analysis: all combinations for 1–8 inputs, up to 16 outputs/probes/LEDs and 512 expanded gates, using an isolated simulator. Results include a truth table, simplified Boolean expressions, and CSV export. X/Z outputs remain explicit; feedback, sequential circuits and packed circuits receive actionable guidance. Generated expressions are not advertised as a globally minimum cover. Reverse synthesis from arbitrary tables/expressions is still a gap.
- Editable native files include all reachable nested custom chip definitions. Import validates complete graphs and restrictions, assigns fresh identifiers, preserves layers, saves before publishing the board, and survives reload. Unrelated sheets are excluded.

## Production bugs found through the browser

- The native simulator ignored edited ROM data because the bridge forwarded `code` while the Rust loader consumed `contents`. The bridge now forwards saved memory data; automatic simulation sessions verify edited saved contents and reload in timed and untimed modes. The actual browser workflow verifies Apply.
- RAM8 ignored saved initial contents, and its delayed evaluator returned X instead of using stateful memory. Both native paths now initialize data and preserve writes correctly. Packaged WASM tests cover seeded reads, address changes, retained writes and reload in both modes; Rust regressions cover all eight addresses.
- Packed wires with saved endpoints could alias unrelated overlapping routes by geometry. Explicit endpoint references now determine connections, with pin/width validation; legacy point-only wires and explicit junctions retain their behavior.
- Keyboard properties editing could lose focus when the lazy inspector loaded after a 24-frame deadline. Pending focus now follows actual mounting and cancels on subsequent user intent or workspace disposal.
- The recovery Make Chip button used a document binding captured before hydration. Its live binding now follows document loading and replacement.
- Opening a native circuit retained the empty board's old zoom and left parts off-screen. Successful file opening now fits the imported circuit in the usable canvas area. CPU example placement also receives the real framing callback.
- Selecting an object-tree part automatically reframed it at up to 400%. Selection now reveals the part without changing zoom, retaining camera position when it is already visible.
- The Score success announcement could be abruptly cut off. It now wraps within its available space; the goal description retains intentional ellipsis and its complete tooltip.
- Final screenshot review found that nested centered mission wrappers could still exceed the mission region and clip both edges. The wrappers now respect their parent's width; the browser regression checks the pin and message against the region's horizontal bounds as well as text and vertical containment.

The unchanged-timeout IndexedDB recovery test was repaired to observe the current reload flow, which no longer opens an alert. Its backup, retry, fresh-context restore, component IDs, wiring and simulation assertions remain intact.

The detailed [Logisim capability review](./logisim-capability-review.md) distinguishes production workflows from backend primitives and names the remaining gaps: general configurable widths/input counts/splitters and memory dimensions; richer input/output devices; arbitrary external multi-circuit `.circ` exchange; reverse combinational synthesis; FPGA integration and other advanced libraries.

## Verification

The automated workflows use actual controls and simulation, with authored circuit fixtures where needed. They are engineering evidence, not a study of unaided first-time users or retention.

Relevant model and rendered verification passed:

- 41 renderer checks across eight files, including conventional gate glyphs, exact wide-bus formatting and explicit four-state readings. `.local/refinement-renderer-final.log`.
- 15 analysis/folding/command-factory checks, including all 256 three-input Boolean functions and save-before-publish failure behavior. `.local/refinement-models-final.log`.
- 16 circuit/file action checks, including successful import framing. `.local/refinement-file-actions-final.log`.
- 40 rendered Home, memory, analysis and command-palette checks across five files. `.local/refinement-rendered-final.log`.
- Camera and object-tree checks cover visible selection preserving the camera, minimal offscreen reveal, viewport offsets and focus restoration. The final keyboard properties browser check also starts with the cold lazy inspector.
- 54 Rust simulator-core checks, 11 packaged WASM checks and 29 packed arithmetic/topology/catalog app checks passed against the rebuilt native artifact. The [capability review](./logisim-capability-review.md) records additional primitive, portability and compatibility evidence.

Final verification:

- Fresh production `pnpm --filter @signal-foundry/web build` passed. Initial JavaScript is 166 KiB gzip; the core editor is 231 KiB within its 300 KiB budget. CSS is 45,223 gzip bytes within the existing 45,500-byte budget. No delivery budgets were raised. `.local/refinement-build-verified.log`.
- Full `pnpm lint` passed after the final implementation and test changes, including Oxlint, workspace typechecks, UI/architecture/source-contract checks and delivery budgets. `.local/refinement-lint-verified.log`. The content audit still reports 45 pre-existing nonblocking dangling/duplicate data records; this pass does not resolve those content warnings.
- `git diff --check` passed.
- **58 distinct applicable browser checks passed across the matrix and focused confirmations**, at 1440×900, 1024×768 and 800×1280. Repeated cases are not added to this count. The portrait project includes touch capability. Viewport-independent interactions deliberately execute once; the consolidated matrix contains 32 intentional skips.
- `.local/refinement-acceptance.log` records 57 passes, 32 intentional skips and one command-palette browser stall. Its captured DOM already showed the requested `aria-selected="true"`; a five-second assertion waited 37.8 seconds without a browser reply. The unchanged isolated command suite passed all three cases in `.local/refinement-command-confirmation.log`.
- After the last mission-width fix and a fresh build, the final command-palette/Score/framing matrix passed all 10 applicable cases with eight intentional skips. This includes full three-stage progression and the strengthened horizontal-containment assertion. `.local/refinement-chrome-verified.log`.
- Browser workflows cover keyboard-only inverter and sequential-chip construction, direct and touch wiring, cancellation/invalid targets/undo, object-tree camera stability, native circuit framing, real memory import/Apply/export/reload, CSV analysis export, arithmetic simulation, nested chip remix, mode handoff, state/recovery actions, and the complete Score Machine journey.
- Targeted Axe checks on Home, parts/share, memory, analysis, Score controls and progression found no serious or critical violations. The command-palette check asserts no reported Axe violations. This is targeted automated accessibility evidence, not a complete assistive-technology audit.

## Screenshots from real workflows

![Home with an interactive binary counter](./images/refinement-home-desktop.png)

![Editable arithmetic circuit showing 6 × 9 = 0x36](./images/refinement-arithmetic.png)

![Truth table and Boolean expression in circuit properties](./images/refinement-analysis.png)

![Memory contents after validation and Apply](./images/refinement-memory.png)

![A tested score circuit with pause, reset and clock controls](./images/refinement-score-controls.png)

![All three Score Machine builds tested and available to revisit](./images/refinement-score-complete.png)

Portrait evidence: [Home counter](./images/refinement-home-portrait.png) and [initial directly wireable Score board](./images/refinement-score-portrait.png).

Earlier evidence remains in [product usability review](./product-usability-review.md) and [Score Machine product review](./score-machine-product-review.md).

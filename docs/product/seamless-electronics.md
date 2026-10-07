# One project, from bits to built electronics

Product architecture proposal, grounded in the repository and official tool documentation reviewed on 2026-10-06. The milestones below are delivery gates, not claims that these capabilities already exist.

## Journeys people should be able to complete

| Person and starting point | First satisfying result | How the same project grows | Evidence that makes the result trustworthy |
| --- | --- | --- | --- |
| Student with a switch and a gate | Change an input and explain an output | Pack bits into words, build an ALU, reuse it in a processor or small graphics engine | Truth tables, clocked traces, reset behavior and reproducible test vectors |
| Maker with a breadboard or Arduino | Run a specific firmware program with a button, resistor and LED | Inspect the electrical circuit, choose actual packages, place and route a PCB | Supported MCU/peripheral list, verified pin mappings, voltage/current assumptions and electrical checks |
| Keyboard builder | Scan a small switch-and-diode matrix | Add a controller, power and connectors; check the enclosure and assemble a board | Matrix/ghosting tests, firmware behavior, package dimensions and reviewed fabrication outputs |
| Digital designer with HDL or a schematic | Debug a subsystem without losing source context | Synthesize a supported FPGA target, or hand off a constrained IC design to an external flow | Tool versions, constraints, equivalence tests, timing/resource reports and source-to-result mappings |
| Board engineer with existing CAD files | Open an editable supported design without losing nets | Review, change, inspect in 3D and exchange files with established tools | Explicit import coverage, stable external identities, connectivity comparison and loss reports |

The distinctive experience is that selecting an output can reveal its bit, gate, package pin, copper route and physical location while preserving the selection and the reason those objects correspond. Users should choose the level of detail for the task in front of them. They should not need to rebuild the design to change views.

## The next implementation milestones

1. **Delivered: native KiCad board export.** The saved board exports as a three-file ZIP using KiCad 9 board syntax. Actual KiCad 10.0.6 CLI and native API checks verify nets, pads, copper, stackup, drills, bottom-side transforms, and rule companions across six fixtures. [Release evidence](../release-evidence/kicad-board-exchange.md) records coverage and omissions. KiCad 9 runtime compatibility, schematic exchange, import, round trips, and manufacturing sign-off remain unverified or undelivered.
2. **Connect one working logical circuit to verified packages.** Use a small packaged-logic example whose datasheet, supply pins, gate units, package numbers and footprint dimensions have been reviewed. Map each logical port to a package pin, derive the board nets, route the board and show the same logical connection in every view. Regenerate after a logic edit with a preview of changed mappings and routes. This bridge has higher priority than adding more independent physical examples.
3. **Remove the scalar/packed simulation cliff.** Make an ordinary one-bit input, clock or reset usable with word-width registers and arithmetic. Give gates configurable widths and split/concat adapters; elaborate widths before running. Demonstrate one-bit control, an 8-bit datapath, a reusable child circuit and HDL export using the same expected trace. Do not silently change four-state or timing behavior to make a design run.
4. **Add a small real-electronics journey.** Start with power, a switch, resistor and LED, then a selected MCU board and a documented subset of peripherals. A breadboard view must derive connections from modeled contact strips and jumper endpoints. Introduce an analog solver and firmware execution only with an explicit model and coverage contract.
5. **Earn a useful PCB workflow.** Add verified part insertion, footprint editing, airwires, power/ERC checks, package and enclosure constraints, pours, net classes and process-specific drill/mask rules. Follow with reviewed schematic exchange and a bounded KiCad importer. Manufacture and assemble a small reference board using versioned reports and outputs.
6. **Demonstrate a graphics system before promising GPU scale.** Build a small, deterministic framebuffer renderer with a command path, arithmetic, memory and display output. Let users follow one pixel through the system. Then export a supported FPGA implementation and compare its behavior with the editor. Scale claims require benchmark designs and measured memory, execution and interaction latency.
7. **Add process-aware IC handoff after the digital contracts are mature.** Integrate a supported synthesis/physical-design flow, preserve provenance and expose its reports. A successful PCB or FPGA workflow does not imply this milestone is complete.

Every milestone includes a native interaction journey, cancellation and one-step undo where applicable, save/reload/export verification, and an example that another person can reproduce. Observe students, makers and engineers using those examples; automated checks alone cannot establish delight or professional readiness.

## Keep one identity across explicit realizations

The existing glossary already distinguishes logical nets, organizational floors, physical devices, footprints, copper layers and vias. Preserve those boundaries. Add the following concepts as the bridge grows:

| Concept | Meaning and required relationship |
| --- | --- |
| Design occurrence | A particular instance of a reusable definition, identified by its hierarchy path. Two instances of the same child circuit have different occurrences. |
| Port or net bit | A named port and bit index in an elaborated occurrence. A word-wide logical bus becomes individually identified electrical signals when mapped to package pins. |
| Realization | An explicit implementation of a function: gate graph, HDL, packaged devices, FPGA target or process-specific IC design. Each realization declares its supported domain and assumptions. |
| Realization binding | A versioned relation between source occurrences/port bits and implementation objects, including gate units, package pins and external identifiers. It can be many-to-many. |
| Model provenance | Source file or datasheet, version/content digest, license, units and verification record for a device, footprint, solver model or generated artifact. |
| Verification result | A report tied to source revision, model versions, tool versions, constraints and test inputs. A source edit can make it stale; it cannot remain an unexplained green badge. |

Persist stable component, wire, junction, device and pad identities. Derive electrical nets from the authoritative connection graph through one elaborator rather than creating independent schematic and board netlists that can disagree. Track the provenance of net merges and splits so a connectivity change can identify the physical routes it affects. A renderer's screen positions, a label and a simulated high value must never substitute for an identity.

Bind hierarchical occurrences, not just child-definition component IDs. Pin bindings need an occurrence path plus port and bit, with a saved source revision and mapping revision. A board net should record which elaborated source signals it realizes. Preserve external KiCad UUID mappings separately from our IDs so re-export and future import can reconcile edits without name-based matching.

Changing implementation must be reviewable. For example, replacing two logical gates with two units in one package also creates supply pins, unused-unit decisions and package placement. Preview additions, removals, remappings and stale copper; Apply is an atomic project change. Preserve a previous realization as an alternative instead of overwriting the source graph. A moved footprint leaves copper fixed and shows disconnected nets until the user reroutes it.

## Abstraction views and geometry views are independent

Offer **System / Logic / Electronics / Board** as task-oriented abstraction views, with **2D / Orthographic / Free camera** as geometry choices where supported. Viewing an ALU as a block or as gates does not create a physical package. Viewing a PCB in 3D does not improve its electrical model.

Allow detail to vary within one scene: a processor stays collapsed while its failing arithmetic unit is open. Show alternatives such as ideal logic, a verified packaged implementation and a transistor teaching model with their own assumptions. Preview and test a realization change explicitly; changing the zoom level must not change the simulator or rewrite the project.

Preserve selection, camera context and inspection history across representations. Show the most useful correspondence first: a bus bit and its physical package pin; a selected logical net and its copper islands; a waveform event and the source component responsible. Fetch or simulate detailed internals on demand, keep hidden renderers idle and cap the detail visible in a large design.

Borrow games' immediate feedback, inspectable systems and meaningful goals. Let a student test a hypothesis, watch one result propagate and keep the successful block in Saved patterns. Professionals need the same clarity with precise values, reproducible traces and direct controls. Cosmetic motion must not obscure signal state or disguise a slow operation.

## What the repository supports, and where the seams are missing

| Current foundation | Concrete gap to close |
| --- | --- |
| `CircuitDocument` persists component, wire, endpoint, junction and organizational-floor data. Hierarchy, saved patterns and HDL paths exist. | Logical-net/bit elaboration and occurrence identity need one shared contract used by simulation, diagnostics, HDL and realization. |
| `simulation/pipeline.ts` selects scalar or packed execution. `packedStudioNetlist.ts` explicitly returns `mixed-simulation-models` when a packed design contains an ordinary scalar part. | Width-one controls, clocks, reset, hierarchy and words cannot yet compose naturally. Replace the editor's catalog-specific cliff with supported lowering into a common digital contract, keeping any genuinely unsupported behavior explicit. |
| Packed arithmetic, registers, counters and memory have simulator implementations. `packages/hdl/src/workflow.ts` describes a binary-equivalence export/testbench domain. | Four-state simulation, timed execution and binary hardware export are different contracts. Keep those distinctions visible; validate supported lowering instead of promising universal HDL equivalence. |
| `BoardDocument` provides millimeter geometry, pads, package pins, devices, copper nets, tracks, vias and stackup. `DevicePinBinding` includes circuit/component/port, optional unit and bit. | There is no verified device catalog, catalog/version provenance, supply-pin model, electrical ratings, realization owner/revision or hierarchy occurrence path. Existing fields make a bridge possible but do not prove that a mapping is correct. |
| `boardProjectValidation.ts` verifies circuit/component ownership and detects some scalar physical-net disagreements. | It deliberately skips bus-tap elaboration and bit mappings, and cannot establish catalog-specific port existence or datasheet equivalence. The realization bridge must supply that knowledge. |
| The board editor offers existing-device placement, routing previews, physical inspection and shared 2D/2.5D/3D views. | New-part insertion, rich footprints, mechanical constraints, broader routing rules and fabrication readiness remain separate work. The crossing sample has no logical pin bindings and must remain labeled as an independent lesson. |
| `inspectBoard` checks copper connectivity, same-layer shorts, clearance, edge clearance and track width. | It is explicitly limited planar inspection. Annular rings, process-specific drills, mask/paste, impedance, signal/power integrity and assembly need additional models or external tools. |
| Projects preserve physical boards beside circuit documents. | Breadboard contacts, jumper/lead mechanics, firmware targets, analog solver models and process-specific IC documents are not represented by the board's current geometry model. |
| Saved-board native KiCad ZIP export preserves supported geometry and the three minimum rules; independent KiCad 10.0.6 checks verify the handoff. | Schematic exchange, native import, richer geometry and part provenance are separate adapters and models. Logical bindings remain metadata until the verified realization bridge exists. |

These are code observations, not competitor comparisons. Source paths are under `apps/web/src/editor/simulation/`, `packages/hdl/src/` and `packages/project-model/src/`. Re-check this table when each milestone lands.

## Build the experience; integrate mature engines

| Build in Signal Foundry | Integrate behind explicit adapters |
| --- | --- |
| Shared identities, occurrence/bit elaboration, realization relations, contextual diagnostics, direct manipulation, learning examples and cross-view inspection | KiCad formats and installed CLI for board interchange and independent checks |
| Digital editing and interactive execution contracts that cover the supported catalog consistently | HDL simulators, Yosys synthesis and supported FPGA place-and-route tools |
| A versioned catalog and model registry with clear electrical assumptions and verified mappings | ngspice for analog/mixed-signal experiments; a chosen MCU instruction/peripheral engine for documented firmware targets |
| Tool jobs, cancellation, status, artifact manifests, report navigation and source-to-result provenance | OpenROAD-family flows and a named process design kit for a bounded IC handoff |

Start each adapter with pinned tools and reproducible local jobs, not an unbounded browser execution promise. Declare its supported features, imported/exported units, unsupported constructs and loss behavior. A parser accepting a file, an electrical check passing and a model matching test vectors are separate results.

### KiCad interoperability

KiCad documents S-expression formats for symbols, footprints, schematics and boards; values use millimeters, and board objects use canonical layer names and UUIDs. The board file has its own version/generator and structural sections. Generate escaped structured data, deterministic mappings and a declared supported format rather than concatenating unchecked user strings. [Shared format syntax](https://dev-docs.kicad.org/en/file-formats/sexpr-intro/), [board format](https://dev-docs.kicad.org/en/file-formats/sexpr-pcb/).

Validate an exported board with the actual installed tool version. KiCad's documented CLI can run PCB DRC, export Gerbers/drills/3D files, and report its version. `pcb drc --format json --exit-code-violations` distinguishes a no-violation result from violations; the documented violation exit code is 5. Preserve the report and distinguish it from parser or command failure. Schematic ERC/parity needs an actual supported schematic, not just a standalone board. [KiCad 10.0 CLI](https://docs.kicad.org/10.0/en/cli/cli.html).

Export a useful subset first. Then add a bounded importer that previews unsupported objects and preserves external identities. A true round trip must retain or explicitly report loss of zones, pad shapes, layer spans, properties and model references; silently flattening them would damage a professional design. The same coverage requirement applies to future EasyEDA, Altium or PADS adapters. “KiCad support” must name its direction, file types, versions and coverage.

KiCad's program is predominantly GPLv3-or-later. Its libraries use CC-BY-SA 4.0 with an exception allowing designs and generated files using library data without imposing that library license on the design. Redistributing library collections retains separate licensing/attribution requirements. Record license provenance for bundled assets and review the distribution boundary before copying program code or redistributing catalogs. [Program licenses](https://www.kicad.org/about/licenses/), [library exception](https://www.kicad.org/libraries/license/).

### Electrical simulation and firmware

ngspice provides a documented circuit-simulation engine and model ecosystem; its XSPICE examples connect analog devices and digital code models through ADC/DAC bridges. Integrate a supported model set and explicit conversion rules. Logic `1`, `0`, `X` and `Z` require declared thresholds, drive impedance and timing when connected to analog nodes; a displayed voltage cannot be guessed from a colored logical wire. [ngspice documentation](https://ngspice.sourceforge.io/docs.html), [mixed-mode examples](https://ngspice.sourceforge.io/xspicehowto.html).

An Arduino journey also requires firmware and peripheral execution. Name the target precisely, starting with one board/MCU instead of treating Arduino as a universal processor. The official Uno Rev3 documentation identifies its hardware and provides pinout and technical resources; use these as model inputs and provenance. Coverage of GPIO, interrupts, timers, serial buses, ADC and PWM must be tested separately. Synchronize firmware and electrical time explicitly and show which peripherals are unsupported. [Uno Rev3 hardware documentation](https://docs.arduino.cc/hardware/uno-rev3/).

### GPU architecture, FPGA and fabricated ICs

A working **GPU architecture** is a verified digital machine: command/control, arithmetic, memory and a defined graphics workload. An **FPGA realization** maps that machine to a particular programmable device and board pin/clock constraints. A **fabricated IC realization** also requires a process, technology libraries, physical design, timing, power distribution and process-specific verification. A **PCB containing a GPU** connects a packaged device to power, memory and other interfaces. These are related journeys with distinct deliverables.

Yosys documents synthesizable Verilog support, synthesis and formal capabilities, and an ISC license. Its documentation describes supported FPGA flows with nextpnr and explains that Yosys alone does not create a placed-and-routed physical layout. Use it as a versioned synthesis adapter, retaining supported-language and target restrictions. [Yosys introduction](https://yosyshq.readthedocs.io/projects/yosys/en/stable/introduction.html).

OpenROAD Flow Scripts documents an RTL-to-GDSII process whose inputs include RTL, constraints and technology libraries, with synthesis, floorplanning, placement and routing stages. Integrating such a flow is a later realization and report-inspection project; our PCB pads and copper layers do not stand in for its process model. Select a PDK with explicit status and validation: the linked SKY130 documentation currently calls its open release an experimental preview and disclaims production readiness. [OpenROAD flow](https://openroad-flow-scripts.readthedocs.io/en/latest/mainREADME.html), [SKY130 status](https://skywater-pdk.readthedocs.io/en/main/status.html).

## How to assess progress without claiming parity

Use reproducible journeys rather than a feature-name checklist: first circuit without help, mixed-width subsystem without a mode change, logical-to-package mapping that survives a source edit, breadboard/firmware behavior with stated coverage, a keyboard board assembled from reviewed outputs, and a small graphics engine matching an external toolchain. Record failures, performance and whether users can explain what they built.

Logisim, EasyEDA, Altium and PADS are comparison targets raised by the user; this document does not establish current feature parity. “ProtoFlow” and “PCBEditor” do not identify unique projects here. Verify the exact product/repository and version before attributing features or designing a compatibility promise. The competitive opportunity is a coherent, inspectable path through representations, earned one verified bridge at a time.

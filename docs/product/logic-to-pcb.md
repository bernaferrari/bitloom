# From first logic circuit to physical PCB

The product should let a beginner make an input light an output, then grow into someone who can design and explain a complete electronic system. The interface should reveal complexity as the work needs it. Games provide goals and satisfying feedback; professional tools provide precision, reliable documents and verifiable results.

The north star is a continuous, beautiful progression from the accessibility of Logisim to complete electronics and PCB design. People should feel delighted by the work itself: understandable signals, direct manipulation, useful feedback and results they want to share. Visual polish and trustworthy behavior are equally necessary.

## Experience standard

- The first useful circuit should require a small number of obvious actions. Help appears where the user is working and recedes once it has served its purpose.
- Moving between flat, orthographic and perspective views preserves the project, selection, connectivity and history. A part remains the same part in every view.
- Dragging a part moves it. Dragging empty space moves the camera. Preview the result, allow cancellation and make the completed edit one undo step. Schematic connections retain their identities; physical copper stays fixed until deliberately rerouted, with newly disconnected nets and shorts visible before applying a device move.
- Advanced controls appear as the design needs them. Choosing a device, assigning a footprint and laying out a board should feel like extending an existing project.
- Each new stage offers a meaningful result before introducing another group of controls. Challenges teach transferable concepts and let people inspect why a circuit works.
- Beauty comes from legible hierarchy, restrained surfaces, consistent symbols and responsive interaction. Decorative effects must never make a signal, pin or action harder to understand.
- A saved project is portable and reproducible. Users can share the actual design, reopen it and continue working with confidence.
- Judge delight through observed use: whether newcomers finish a circuit without guidance, whether returning users can predict interactions, and whether people can explain and share what they built. Passing automated checks supports this goal but does not establish that people love the product.

## Shared views, distinct models

The circuit is the source of truth. Its 2D, orthographic 2.5D and perspective 3D views share component and net identities, selection, saved data and undo. The 3D camera supports orbit, pan and zoom with pitch limits. The spatial renderer projects actual coordinates and elevations; it does not create a second circuit or convert connectivity into a picture. Camera state belongs to the view and never changes the document.

Physical PCB design needs an additional board model. Logical gates and digital bus blocks are not automatically physical packages. A device definition must map logical ports to numbered physical pins and footprints. A logical net must become a physical net before copper can be routed. A generated schematic or attractive 3D view does not establish electrical correctness or manufacturability.

The current editor's Logic, Control and Power floors are circuit organization. They are not a fabrication stackup. Physical copper layers need material, thickness, ordering and clearance rules, and board dimensions need explicit physical units. Keep this boundary visible in the model while making the user's transition smooth.

## Delivered physical foundation

The Studio Board action opens a separate physical workspace within the same saved project. Its flat, orthographic and free-camera views derive from one millimeter-based board: outline, copper and dielectric thicknesses, footprint pads, device envelopes, tracks and plated vias. Exploding layers changes presentation spacing only. Connection details reports actual pads, copper islands, centerline lengths by layer, via drills and spans; Inspect layers reveals the selected connection without changing the document.

The crossing lab provides two independent nets on a 40 × 28 × 1.6 mm board. Manual routing previews orthogonal copper and explicit layer transitions before a single undoable commit. A bounded assisted search provides checked alternatives for a two-pin net. Short, clearance, edge and width failures remain visible; incomplete endpoints, same-pin loops and phantom layer-toggle vias cannot be committed. This is an initial local physical layout workflow, not a general autorouter or a fabrication-ready PCB suite.

Intentional schematic crossings have their own connection action: Join crossing creates a saved junction, and Keep separate removes that junction when it has no third branch. The simulator and all projections use the same saved identities. An insulated crossing, an electrical junction and a physical plated via have different meanings and remain distinct throughout the product.

Existing physical devices can now be selected, moved on a quarter-millimeter grid and rotated in quarter turns. Fields preview the same candidate in every view; dedicated 2D dragging and keyboard movement preserve the grabbed offset. Apply is one saved undo step, Cancel restores the exact original, and copper stays fixed. Placement checks expose changed connectivity and planar violations before Apply. Coordinates outside the board outline cannot be applied. A verified device catalog, new device insertion, footprint editing, logical-to-package mapping UI, copper pours, mixed-signal solving and manufacturing exports remain capability work. The [physical domain](./physical-board-model.md) defines the implemented data and validation boundaries.

Project JSON and Git exports preserve physical boards alongside complete circuit sheets. Saved circuit patterns are searchable in the Parts library, can be renamed and placed after reload, and retain their component, endpoint, wire and junction identities through fresh copy identities and one undo step.

The saved physical board can also be downloaded as a native KiCad ZIP, with project settings and matching design rules beside its copper file. This gives users an editable handoff to an established electronics tool while keeping source identities and bindings as metadata. It does not invent a corresponding schematic, verified component library, or manufacturing readiness. [Seamless electronics](./seamless-electronics.md) specifies how versioned realizations will connect digital behavior, electrical devices, physical packages, and process-aware chip design without confusing camera projections with abstraction levels.

The broader electronics goal needs distinct stages with shared project context: digital architecture for a working processor or GPU, electrical device models for breadboards and Arduino peripherals, and physical realization for boards and assembly. Transistor-level integrated-circuit design needs an additional process and device model; a board footprint or a 3D package is not that model. Each stage must earn its correctness and scale through reproducible examples and verification.

## Progression to deliver

1. **Learn and build.** Clear symbols, natural part search, one-step undo, circuit challenges, live signals and useful explanations. Configurable widths, input counts and splitters should replace growing lists of special-case components.
2. **Build systems.** Reusable chips, memory, buses, timing, HDL, test benches, waveform inspection and robust multi-circuit exchange. A student should be able to inspect a failure; a professional should be able to reproduce it.
3. **Choose real electronics.** Device definitions with voltage limits, electrical pin types, numbered packages, footprint associations and verified mappings from circuit nets to physical pins. Analog/mixed-signal modeling needs its own solver and explicit limitations.
4. **Lay out a board.** Board outline and stackup, footprint placement in millimeters, airwires from the netlist, copper tracks, vias, pours and constrained routing. The 2D layout and 3D assembly views must refer to the same board model. Introduce collision, clearance, connectivity and electrical checks alongside the first routing tools.
5. **Make and share it.** Deterministic manufacturing exports, drill files, assembly/pick-and-place data, BOM, check reports and reproducible project files. Collaboration and review should expose model changes, unresolved checks and component decisions.

## Quality bar

- Every interaction gives an immediate, legible response and an obvious way to recover.
- A beginner can finish a real circuit without memorizing component IDs or commands.
- View switching preserves context. Orbiting or panning cannot change wiring; editing cannot accidentally become a camera gesture.
- Parts and signals remain readable in all projections. Depth helps understand a system and is never required to access essential information.
- Render only on changes, cap pixel density, keep unused views idle, and apply detail/culling limits before adding decorative effects.
- Physical connectivity and checks remain authoritative even when labels, copper or 3D models are hidden.
- Describe delivered capabilities accurately. Digital simulation and the initial local physical board workspace are available; full PCB design still needs verified device realization, placement, broader rules and manufacturing exports.

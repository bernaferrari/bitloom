# Safe input selection and consistent number controls

This pass separates selecting a live input from operating it, while preserving the immediate switch interaction.

| Before | After | Why |
| --- | --- | --- |
| Shift-selecting or deselecting a switch changed its signal. Modified clicks on momentary buttons could pulse the circuit. | Modified selection never operates an input. Plain switches still toggle immediately and plain buttons still produce a held pulse. | Selecting, inspecting and grouping components should be safe for a running design. |
| Every click on Number In changed its value. In 2D the body halves counted up/down; in 3D Shift was required to decrement. | The value area selects. A visible divided stepper column increments/decrements consistently in schematic, 2.5D and 3D. | The action follows the visible control, works with touch and survives rotation. |
| The physical DIP body in Board preview had an invisible click-to-count operation. | The DIP body selects; exact input editing remains available in Inspector and Circuit navigator. | A physical package should not expose an unseen logical stepper. |

The shared input resolver uses circuit coordinates transformed into the component's rotated local coordinates. 3D picking intersects the actual control face, so tilt does not move the active zones. A number step requires press and release inside the same zone; dragging from a control still moves the part without also changing its value. Model dimensions, ports, wiring, undo history and camera policy are unchanged.

## Verification

- Nine focused unit cases cover all four rotations, 4/8/32-bit inputs, body/port/perimeter exclusion, every selection modifier and ordinary switches/buttons.
- Forge typecheck passes.
- Native desktop 1440×900 and touch 800×1280 pass `e2e/input-selection.spec.ts`: real Shift add/remove selection preserves exact simulator inputs, ticks, waves, version and trace history; plain switches and button pulses remain functional; normal and rotated number inputs support increment, decrement and wrap in all three logical views; Board preview selects its numeric DIP body safely.
- Tests assert the project and edit history remain unchanged by input selection/operation. No page errors occurred.
- A peer review found no correctness blocker. The stepper's physical target size remains zoom dependent; Inspector and Circuit navigator retain the exact-value accessible path.

Representative screenshots:

- [Desktop 3D number](images/forge-input-controls-3d-number-1440x900.png)
- [Desktop rotated number](images/forge-input-controls-3d-rotated-1440x900.png)
- [Touch 3D number](images/forge-input-controls-3d-number-800x1280-touch.png)
- [Touch rotated number](images/forge-input-controls-3d-rotated-800x1280-touch.png)
- [Touch schematic](images/forge-input-controls-2d-number-800x1280-touch.png)
- [Touch board selection](images/forge-input-controls-board-selection-800x1280-touch.png)

## Concrete followup

Connection previews currently treat every opposite-direction pin as compatible even when bit widths differ, while Circuit navigator rejects mismatches. A future shared connection assessment should name the destination and bit width, distinguish a mismatch from a valid connection and preview replacement of an existing driver. This pass does not change wiring semantics or silently alter loaded circuits.

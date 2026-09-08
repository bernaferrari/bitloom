# Reusable counter chip

The counter reuse flow exposed three connected defects:

1. Named LED/pixel outputs disappeared inside a folded chip because only explicit OUTPUT components became ports.
2. Sibling-circuit readers initialized fresh Yjs root maps before loading saved updates. Those competing maps could hide the persisted child body, replacing a stateful circuit with an empty one during simulation refresh.
3. Counter mission checks discarded subcircuit references, counted only top-level primitives, and ran without the child library. A mission requiring a chip could therefore reject the same working counter after folding.

Folding now converts selected, named LED/pixel indicators into output ports at the same signal coordinates. Rotation is accounted for; unlabeled internal indicators remain internal. Library readers load into an uninitialized document and return no snapshot when persistence contains none. Counter validation retains chip references/rotation and evaluates the nested gate structure and stateful vectors with the circuit library.

## Verified behavior

The Play visual-machine browser flow builds the counter and checks all 16 rising increments, falling-edge hold, and rollover. It then selects the circuit, uses the ordinary Make Chip command, verifies the same complete cycle through the chip, and confirms that the mission completes. The parent has one chip plus CLK and Q0–Q3 ports. After save/reload it still has those six components and advances/holds correctly on clock edges.

All five Play browser flows pass. Eighteen focused web unit checks cover counter and fold behavior, including LED/pixel signal locations at all four rotations. Six collaboration checks include reading the same saved state repeatedly without competing root maps. Production build, web lint/typecheck, and collaboration typecheck pass. `counter-reusable-chip.png` is captured in the visual ownership test output for review.

## Scope

This establishes a working path from a flat counter to a reusable counter chip. It does not establish arbitrary partial-selection boundary extraction, every mission's hierarchy compatibility, or meaningful multi-chip scaling by itself. Those broader capabilities and human learning/enjoyment validation remain part of the active goal.

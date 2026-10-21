# Clear wiring and continuous signal transport — 21 October 2026

The user reported that dragging from an input sometimes showed an output, wire dragging looked square and confusing, and moving values disappeared rather than entering and leaving gates.

## Changes

| Before | After | Reason |
| --- | --- | --- |
| A reattached input was described by its fixed output anchor | “Move input end” identifies the grabbed input, with the fixed anchor separately named | The feedback now matches the thing under the pointer |
| A reverse draft changed path order when it acquired a target | Preview paths consistently run output → input, including free reverse drags | Motion has the same electrical direction before and after snapping |
| Spatial previews used square segment boxes and rotating cubes | Rounded conductor geometry with calm, direction-aligned markers | The preview predicts the committed cable |
| A quiet circuit emptied after its last change packet arrived | A bounded stream periodically samples actual source values | Steady zeros and ones remain observable |
| Values stopped at a gate socket | Curved input lanes enter the rule stage; the observed output leaves its output lane | The operation has a visible entrance and exit |
| Static-label collision tests hid an admitted moving value mid-route | Continuous carriers remain visible around turns and through gate lanes | Avoid unexplained blinking while following a value |
| Operating a source hid the receiving gate's rule and outgoing transport | Focus includes the immediate primitive gate and its result wire | Show a consequence without expanding an entire machine |
| Large square signs grew with close zoom | Compact round carriers retain a readable size | Motion stays subordinate to the circuit |

![Continuous observed values in the spatial workbench](images/forge-signal-conveyor-one-iso-1440x900.png)

![Moving an existing input end](images/forge-wire-direction-move-input-3d-1440x900.png)

## Meaning of the motion

These are samples of real simulator values, presented as a teaching conveyor. A carrier retains its sampled value and unknown mask. Connected segments share a net/sequence observation so the same value survives a gate entrance or fan-out boundary. A gate's output lane observes its actual output; it never invents an intermediate value, including before an inversion.

The conveyor does not drive the simulator or add propagation delay. It is not a model of charge carriers, current or electrical travel time. Existing captured-change packets and factory delivery events retain their separate behavior. The periodic stream is illustrative and can miss changes between its samples; debugging history remains the source for those events.

## Verification

- `pnpm lint`: passed, including registry, Oxlint and repository package checks. Existing warnings remain.
- `pnpm test:forge`: 147 files, 1,289 tests passed.
- `pnpm build:forge`: passed; existing large-chunk warnings remain.
- Native reverse-wiring checks: six passed across schematic, 2.5D and 3D on desktop and touch. They exercise actual input-origin gestures, wire selection, both moved endpoints, cancellation, one-step Undo, endpoint descriptions and real engine values.
- Native motion checks: six passed across schematic, 2.5D and 3D on desktop and touch, including the final round-carrier styling. They observe traffic for longer than the former one-trip duration; track the same carrier through wire and gate movement; toggle the actual source; compare moving wire/gate pixels with the same static circuit; and verify unchanged document, history and runtime from animation alone.
- Reduced motion removes travel while retaining stationary endpoint values. Restoring motion resumes observation without changing simulation state.
- Direct tests cover rounded preview geometry, exact endpoints/elevation, arbitrary route length, repeated endpoint headings, retained high/low/unknown observations, phase continuity, independent nets, pooled identity/resource budgets, and one-hop scope boundaries.
- The rebuilt production preview was inspected in Chrome using the user's saved Half adder. A real 3D switch toggle updated the source and immediate gate explanation; the saved wiring was preserved. The workbench remains open in 3D.

The new steady 2D stream has a 48-carrier budget; the spatial stream has the same budget and shares one glyph atlas/draw call with the existing captured stream. Density is normalized across the visible routes instead of dropping random items mid-route. Large contextual overviews remain quiet. Frame updates run outside React; hidden and reduced-motion views stop the new travel.

## Findings from verification

- Spatial picking invalidates its geometry revision when stroke width changes. Using that revision for the conveyor reset would have relabeled in-flight values after a toggle. Continuous transport now keys off actual track identity instead.
- 2D captured-trace resets are separated from the continuous observation epoch when scene, nets and routes are unchanged. Real route/context changes start a fresh baseline.
- A new test initially waited for an SVG wire hit path that only exists on hover/selection. The corrected harness targets the actual routed centerline, then verifies the native selection.
- The browser configuration forces reduced motion by default. The motion harness now explicitly enables motion before loading and asserts the real media query; it subsequently verifies the reduced-motion path as well.

This pass does not resolve the separately tracked intermittent fast Shift-selection issue `sf-nj8.35`, establish analog realism, or prove human learning outcomes. It improves the concrete wiring and observation experience without broadening those claims.

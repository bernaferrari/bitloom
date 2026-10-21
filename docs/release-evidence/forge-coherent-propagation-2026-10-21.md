# Coherent live values and explicit propagation — 2026-10-21

Live signal motion now shows current simulator values, rather than retaining historical samples on a route for an arbitrary visual trip. Unequal-length branches of the same net update together. This removes old moving ones over a gate that has already gone low. Historical packet sampling remains available to the underlying observation machinery; it is no longer overlaid on the live workbench.

Analyze → Slow propagation starts paused. Next gate step advances the engine's actual pending delta cycle; Run advances those cycles at a readable interval. Pause holds pending changes. Drawn cable length does not determine these logical steps. This is a teaching/debugging model, not calibrated device or interconnect timing in nanoseconds.

3D branch connections use the conductor's own geometry and width instead of separate oversized glowing discs. Inspected primitive gates have exposed conductor geometry, open-top contacts, and vertical access leads outside their shells. Marker motion and conductor meshes use exactly the same paths and heights. Quiet contextual visibility and reduced-motion static values remain supported.

Validation:

- Forge unit suite: 151 files, 1,311 tests passed.
- `pnpm lint`: passed, including Oxlint, CSS registry, and workspace TypeScript checks.
- Production Forge build: passed; existing large-chunk advisory remains.
- Native spatial/touch verification: in progress; results will be recorded after a stable rerun.

Primary reference: [Logisim splitter semantics](https://www.cburch.com/logisim/docs/2.7/en/html/libs/wiring/splitter.html). Logisim deliberately separates immediate wiring from component propagation. Real devices and interconnects have physical timing; arbitrary drawing distance and decorative motion do not provide that model.

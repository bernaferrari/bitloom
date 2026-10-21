# Forge wire jumps — 2026-10-20

Automatic crossovers now rise over the other conductor in the spatial views. The bridge, moving values and selectable wire use the same centerline. A crossing does not connect independent signals; fanout from the same source remains connected logically.

| Before | After | Why |
| --- | --- | --- |
| A 3D jump detoured sideways at a constant height. | A continuous conductor rises from 0.009 to 0.064 world units and returns to its original route. | Both orthographic and free-camera views show real separation. |
| Packets traveled through the original flat crossing. | Geometry, captured numeric packets and workshop items share the raised centerline. | The moving explanation agrees with the object being explained. |
| Schematic animations and picks followed a straight line beneath the drawn hop. | The schematic caches one bridge path for paint, selection, hit testing and both animation layers. | A visible wire behaves as its shape suggests. |
| Only one of several coincident fanout branches received its jump. Fractional crossing columns were rounded. | Every drawn over-branch receives the exact crossing position. | Branches cannot paint a flat wire through an otherwise correct bridge. |
| Nearby humps could overlap, and corner rounding could erase a crossing. | Nearby crossings share a raised deck; corner rounding preserves clearance at exact crossing positions. | Dense routes remain continuous and legible. |
| The wire Inspector did not explain a crossing. | A brief explanation states that signals stay separate; an optional list identifies over/under relationships and follows the other wire. | Learners can inspect the connection rather than infer it from color. |
| Fit during a 2.5D-to-3D transition could preserve a temporary narrow lens, then crop the circuit. | Camera commands compose with the transition's intended projection and framing. | Rapid view changes keep the circuit and its inputs reachable. |
| At portrait Fit zoom, moving values could all disappear below the readability cutoff. | Billboard tiles enlarge just enough to reach 18px, capped at twice their natural size. | Zeros and ones stay readable; distant traffic, overlaps, static-label collisions and clipped words remain culled. |

The saved circuit graph and manual waypoints are unchanged. The traveling bits visualize information observed from the digital simulator. Physical board routing remains a separate workflow.

## Verification

Regression tests were observed failing before repairs: constant-height conductor endpoints, missing packet elevation, schematic flow/picking, coincident fanout and fractional crossings. Tests inspect transformed production shaft geometry for clearance and continuity, then sample packets on that same built path.

- **1,040 Forge tests across 111 files pass.** `.local/forge-wire-jumps-release-tests.log`.
- **`pnpm lint` passes**, including the CSS registry, enabled Oxlint rules and workspace checks. `.local/forge-wire-jumps-release-lint.log`.
- **`pnpm build:forge` passes.** Existing large-chunk warnings remain. `.local/forge-wire-jumps-release-build.log`.
- The maintained native jump tests use real mouse/touch input and the production renderer's actual centerlines. They verify all three projections, independent input values, coincident fanout, visible bridge picking after orbit, crossing navigation, Undo and durable reload. Animated `1` and `0` are sampled on the actual raised path; reduced motion clears traffic.
- Camera checks retain native orbit, pinch, pan, zoom, fit and lesson-panel constraints. Two old test assumptions were corrected: the stage now spans the viewport, and a floor gesture must begin on exposed canvas rather than behind the floating Inspector.
- Ten existing wire-preview and signal-selection workflows pass on desktop and touch. `.local/forge-wire-jumps-existing-workflows.log`.
- **Final native release matrix: nine pass, one intentional skip.** Desktop 1440×900 and portrait touch 800×1280 cover the jump and camera workflows; the additional GPU close-up uses its dedicated 1280×720 desktop viewport. The duplicate desktop-only GPU case is intentionally skipped on touch. `.local/forge-wire-jumps-release-native.log`.
- `git diff --check` passes.

The camera diagnosis was observed red before the repair: Fit during transition retained a 1.5° lens, then the controls clamped the camera distance and projected an input far outside the canvas. The corrected sequence reaches the intended 38° perspective and keeps the input visible. Portrait traffic diagnosis separately proved that the packets traveled, but their 15.4–17.9px tiles were rejected by the 18px readability threshold. The final shader and collision layout share the same bounded scale; tests check the actual uploaded scale and glyph offsets.

## Captured interface

![A raised crossing in the 3D workbench](images/forge-wire-jump-3d-1440x900.png)

![The corresponding schematic crossing](images/forge-wire-jump-2d-1440x900.png)

![Readable zero packets traveling over the bridge in a portrait view](images/forge-wire-jump-flow-3d-800x1280-touch.png)

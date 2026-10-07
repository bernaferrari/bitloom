# Physical placement and reusable circuits

This refinement makes existing physical devices editable and saved circuit patterns discoverable after reload. It extends the [physical crossing milestone](./physical-crossing-milestone.md) toward the [logic-to-PCB progression](../product/logic-to-pcb.md). The evidence concerns the workflows below; professional electronics, integrated-circuit design and user preference still need their own validation.

## Delivered experience

| Intent | Result |
| --- | --- |
| Select a physical device | Click its body or pad in any projection, or choose it from the keyboard-accessible Devices list. Routing keeps pad priority. |
| Place precisely | Edit millimeter coordinates and quarter-turn rotation in every view. Decimal-comma and incomplete text remain editable. Invalid coordinates, grid values and package/pad extents outside the outline block Apply. Concave outline cutouts are checked. |
| Move directly | Choose Move selected device, then drag it in 2D with the grabbed offset preserved. Movement snaps to 0.25 mm. Arrow keys move 0.25 mm; Shift moves 1 mm. Camera gestures cannot place copper. |
| Understand consequences | Preview retains existing tracks and vias. Newly disconnected nets are named; preview checks expose shorts, copper clearance, edge clearance and width results separately from the saved board's checks. |
| Recover predictably | Apply creates one saved board undo step. Cancel and Escape restore the original; fields can cancel a preview without closing the workspace. Move, successful Apply and Cancel return focus to the editing surface. Failed saves retain the editable draft and last saved document. |
| Keep essential controls close | Routing and placement actions appear first. Device lists and layer stackup use disclosures. Apply/Cancel stay above potentially long preview reports. |
| Reuse a working circuit | Parts → Saved offers persistent patterns with names, part/wire counts, search, keyboard selection and inline rename. Choosing arms the next canvas click and returns canvas focus. Browsing, renaming and cancellation do not edit the circuit. |
| Retain the connection graph | A placed copy remaps component, endpoint, wire and junction identities together. Joined crossings, free branches, packed metadata and legacy patterns remain supported. One undo removes the complete copy. |
| Recover stored patterns | Damaged records do not hide healthy neighbors. Invalid libraries and storage failures expose recovery guidance and preserve stored data. Rename failures retain the user's draft. |
| Navigate with a keyboard | Parts, Layers and History use roving tab focus, associated panels, arrows, Home and End. Native button and disclosure activation remains available. |

The new copy is available in English and Portuguese. Numeric fields use a 16px font and a decimal keyboard. Existing surfaces, theme tokens and bounded CSS are reused.

## Review findings repaired

Independent integration review found that a device preview could hide a real short behind the saved board's clean check count. Preview inspection now displays those issues and labels saved checks explicitly. Review also caught inaccurate click guidance, movement arrows losing focus after choosing Move, and numeric inputs sanitizing unfinished edits. Browser accessibility checks caught a skipped heading level in the saved-pattern panel. These failures were repaired without disabling assertions or raising budgets.

## Verification

- Placement helper, routing and session regressions: 24 cases across three files. `.local/device-placement-model-unit.log`.
- Reactive placement intents: six cases for draft history, preview isolation, permissions and persistence. `.local/device-placement-model-intents.log`.
- Rendered placement, workspace and viewport: 23 cases across three files. `.local/electronics-editor-rendered-final.log`.
- Viewport drawing and gesture regression: 22 cases. `.local/device-placement-viewport-regression.log`.
- Pattern storage, topology, copy and intents: 39 cases across seven files. `.local/saved-patterns-unit-final.log`.
- Rendered pattern library, palette and rail: 38 cases across four files, including roving focus and filtered rename recovery. `.local/saved-patterns-rendered-final.log`.

These runs overlap and are not summed into a combined test count.

Production and native evidence:

- Full `pnpm build` passes, followed by a web rebuild after visual refinement. `.local/electronics-editor-build.log` and `.local/electronics-editor-build-final.log`. Initial JavaScript is 167 KiB gzip, core editor is 245 KiB against the unchanged 300 KiB ceiling, and aggregate CSS is 45,238 gzip bytes against the unchanged 45,500-byte ceiling.
- Nine native browser cases pass across 1440 × 900, 1024 × 768, and 800 × 1280 touch layouts. `.local/electronics-editor-native-final.log`. The physical paths prove routing, real via transitions, selection, comma decimals, wrong-net short inspection, keyboard and pointer moves, cancellation, all projections, one-step undo/redo and exact persisted reload. The circuit path proves join/separate, simulation, chip reuse, saved-pattern search/rename/placement and durable undo/reload.
- Eight existing desktop cases pass: keyboard inverter and sequential chip, packed buses, first-light/first-hour campaigns, and visual, sound and programmable chip ownership. `.local/electronics-editor-existing-workflows.log`.
- Native accessibility scans report zero violations for board routing in dark/light themes, device previews, and the saved-pattern library at all three sizes. Native tests also verify control activation, focus, physical target sizes and separated device-row labels. These checks complement user testing with assistive technology.
- The final search input avoids duplicate browser/custom clear buttons while retaining searchbox semantics, a labelled Clear search action and Escape behavior. The complete circuit and library workflow passes again at all three sizes after this refinement. `.local/electronics-editor-patterns-final.log`.
- The placement workflow passes again at all three sizes with the complete repair loop: reload the moved device, preview and apply a route for its disconnected net, verify restored connectivity and unchanged devices, then undo/redo the route independently from the device move. `.local/electronics-editor-placement-final.log`.
- Required `pnpm lint` passes on final production source, including Oxlint, source/maintainability/import contracts, unchanged bundle budgets and workspace typechecks. `.local/electronics-editor-lint-final.log`. `git diff --check` passes. No budgets or existing visual baselines were relaxed.

## Captured interface evidence

![One physical device placement preview in the perspective view](images/physical-device-placement-preview.png)

![Precise physical placement in the touch portrait layout](images/physical-device-placement-preview-portrait.png)

![A renamed saved pattern ready to place after reload](images/saved-patterns-library.png)

![Saved patterns with native search and placement in portrait](images/saved-patterns-library-portrait.png)

## Capability boundaries

The board workspace edits the first saved board and now moves or rotates its existing devices. Verified catalogs, new device insertion, custom footprint authoring, logical package mapping, pours, general autorouting, full manufacturing DRC and fabrication exports remain work to deliver. Planar copper inspection does not model component collisions, thermal behavior, impedance or assembly constraints. Package bodies remain labeled approximations where dimensions are unavailable.

Digital circuit simulation, breadboard/analog device simulation, MCU firmware execution, PCB assembly and transistor-level chip design need separate models with explicit mappings inside the project. The current placement workflow does not establish Arduino emulation or an integrated-circuit process model. The digital editor retains the scalar-to-packed interoperability and exchange gaps in the [first-principles plan](../product/design-from-first-principles.md). This milestone provides a tested editing foundation, not evidence of readiness to design production GPUs or replace a professional EDA suite.

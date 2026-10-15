# 3D sockets and learning surfaces — 2026-10-15

This pass improves Forge's editable digital-logic views. It does not add electrical-field simulation, transistor fabrication, or PCB verification.

| Before | After | Why |
| --- | --- | --- |
| Flat pin dots and oversized animated rings | Recessed signal lenses inside shallow metal collars; restrained focus rims | A stable connection target that reads as an object when the camera tilts |
| Floor-painted wires | Shallow, lit traces with round joins | Signals follow a visible physical path in the same coordinate system as the sockets |
| Tall gate blocks | Shallower beveled housings | More of the operation remains visible at the normal camera angle |
| Crowded black operation panels and clipped digits | Curved inset channels, larger rule captions, silhouette-aware value anchors | Teach the rule without hiding the familiar gate shape |
| Inversion and output digit collide at tapered gate tips | Dedicated inversion mark; actual output remains in the external port label | Keep the rule distinct from its observed result |
| Clicking a switch hides its downstream gate explanations | Bounded one-hop neighborhood follows the selected source | Changing an input preserves the cause-and-effect explanation |
| Repeated wire scans for output fanout | Cached circuit topology | Keep explanation cost bounded as circuits grow |

Both zero and one remain explicit values. Moving bits illustrate information propagation, not individual electrons. Unknown values remain unknown; the rendering does not invent intermediate values or evaluate a second logic model. Existing reduced-motion behavior remains in place. The physical socket centres preserve the existing wiring gesture and hit-testing plane.

## Validation

- Forge unit suite: 694 tests across 67 files passed.
- Forge production build passed.
- Native browser verification passed at 1440 × 900 and covers AND, OR, XOR and NAND observed values, unknown inputs, camera changes, source selection, real pin dragging, and undo.
- Root `pnpm lint` passed; final run log `.local/ports-redesign-lint.log`.

## Remaining design work

Gate-face channels are explanatory overlays; this pass does not animate tokens through the internal operation. At distant zoom the renderer uses the simpler gate identity. Dense scenes still need further label-priority work and student usability testing. This is a focused improvement to the learning editor, not evidence of professional GPU-design readiness.

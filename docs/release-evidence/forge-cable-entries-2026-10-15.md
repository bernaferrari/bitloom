# Continuous cable entries — 2026-10-15

The previous circular sockets faced upward while conductors approached horizontally. That implied a connection the geometry never made.

| Before | After | Why |
| --- | --- | --- |
| Upward-facing circular sockets | Open-ended rectangular sleeves aligned with each pin's routing direction | The wire visibly enters the component rather than ending beside a hole |
| Separate coloured socket lens | Continuous conductor through the sleeve | The value belongs to the wire, without an unexplained additional indicator |
| Input-only internal leads | Short internal leads at both inputs and outputs | Connect the cable entry to the component housing |
| Floating traveling bits | Bit markers closer to the trace | Keep the teaching overlay associated with its wire |
| Circular hover rings | Small square connection outlines | Distinguish the interaction affordance from physical geometry |

The tunnel is a stylized cable entry, not a claim that gates contain pipes. Bits visualize digital information; this is not a simulation of charge, current, or electromagnetic fields. Internal operation surfaces remain explanatory overlays.

Validation: 699 unit tests passed, including conductor clearance and all four terminal orientations. Native browser test passed for camera changes, logic/unknown values, source selection, actual wiring, and undo. Required root lint passed. Logs: `.local/cable-entry-tests.log`, `.local/cable-entry-e2e.log`, `.local/cable-entry-lint.log`.

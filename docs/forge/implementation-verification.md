# Forge integration verification

This work completes the paused product surfaces rather than treating partial files as finished features. The scope is Forge, the classroom/grader, Logisim compatibility, and the collaboration packages. The older `apps/web` application remains a separate test surface.

## Implemented

- Home has learner, teacher, and builder entries, a working half-adder, real circuit thumbnails loaded near the viewport, and a comparison that distinguishes abstract timing from physical estimates.
- Teach supports local sharing and the connected classroom. Help searches concepts, the same shortcut data as the editor, and a Logisim glossary. English and Portuguese are authored; other locales currently use English fallback for these pages.
- Classroom creates classes and assignments from a reference board, distributes locked-boundary starters, checks and submits student work, recomputes scores on the server, displays results, and exports CSV. Teacher keys are private browser credentials. Sequential classroom assignments use the CLI test format rather than automatic reference sampling.
- The headless grader accepts Forge JSON, share-link text, and supported Logisim files. It provides human, JSON, and Gradescope output. The Gradescope template installs Node from the official checksum-verified release manifest and writes valid failure results. The Linux hosted setup was not executed on this Mac.
- Live rooms provide viewer/editor links, schematic cursors and camera following, per-person document undo, and comments attached to parts. A configured collaboration server is required. Presence updates are bounded to 10 Hz and document updates are batched to stay below the server message budget. Interactive simulator input values remain local, and 3D camera following is not implemented.
- Editor improvements include searchable Logisim aliases, shared properties, per-input inversion and Facing, ROM hex editing with Undo, occurrence-specific RAM pokes, wire probes, keyboard waveform cursors/deltas, and chip pin ordering. Arbitrary vector chip artwork is not implemented.
- Logisim conversion covers measured gate appearances through eight inputs, common muxes, adders/carry, classic subcircuits, signed comparators, split/merge buses, ROM, supported RAM/register/counter modes, and tunnel connectivity. Custom appearances, enabled muxes, alternate/bidirectional/synchronous memory modes, and counter load/down modes are rejected with reports. Incomplete imports cannot be graded. Conversion is not lossless XML preservation.
- 3D metal pin pads use one owner-aware instanced batch. Overview level-of-detail reduces each repeated AND body from 2,142 to 56 triangles; detailed tunnels return near the camera. Cable cross-sections simplify only below a two-pixel threshold. The measured 3,700-part overview submitted about 1.55 million triangles and 18 draw calls. Isolating the pad subsystem measured 11,099 fewer draw calls than reconstructing the old per-pad meshes. This is a synthetic board under software graphics, not an actual CPU or proof of universal 60 fps.
- 3D interaction fixes wake the renderer on wheel-driven camera changes and preserve selection during a short Alt camera gesture.

## Evidence

- Full Forge suite: 209 files, 1,709 tests pass with two workers, including the original performance thresholds. A completed-route geometry test explicitly disables the interactive time budget for its exact geometry assertions.
- Classroom API: 41 tests; grader CLI: 2 tests; Logisim compatibility: 195 tests. Server-side grading and the distributable grader bundles build successfully.
- Final browser matrix: five desktop scenarios and two 800-pixel touch scenarios pass across both themes. Six additional 3D/responsive scenarios pass across combined runs, including overview/detail restoration, native wheel wake-up, camera selection preservation, and 375/800-pixel live-room controls. On narrow canvases, the floating Inspector is dismissed before selecting a component or wire behind it.
- Real-server browser flows cover teacher assignment creation, student submission, verified grading and CSV download; Logisim file import/report/export; and two-person room permissions, comment replication, shared edits and local undo.
- Screenshots live in `docs/release-evidence/images/forge-*`. Local logs and rendering benchmark reports live in `.local/`.
- `pnpm lint`, workspace typecheck, and affected production builds are checked during integration. Existing warning output remains visible; rules are not disabled to make these features pass.

The full workspace test run also reported 99 failures in the untouched legacy `apps/web` surface (3,758 tests passed there). That repository-wide run is not green and must not be represented as a passing release check.

See [teaching and server setup](teaching-and-collaboration.md) and [the Gradescope template](../../apps/forge-grader/gradescope/README.md) for running the features.


## Visual evidence

- [Home, light theme](../release-evidence/images/forge-home-light-chromium-1440x900.png)
- [Home, dark theme](../release-evidence/images/forge-home-dark-chromium-1440x900.png)
- [Verified classroom results](../release-evidence/images/forge-classroom-verified-results.png)
- [Touch probes and timeline](../release-evidence/images/forge-probes-timeline-dark-chromium-800x1280-touch.png)
- [3,700-part overview](../release-evidence/images/forge-3700-parts-batched.png)
- [Light-theme metal contacts](../release-evidence/images/forge-metal-pads-light.png)
- [375-pixel live-room controls](../release-evidence/images/forge-live-room-375.png)

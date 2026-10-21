# Selection explains one thing at a time

The selected GPU shader now shows its own three observed port values. Selecting a wire shows its exact endpoints. Operating an input still reveals the receiving input and immediate gate result, including real unknown states, without exposing unrelated neighbouring ports.

| Before | After | Why |
| --- | --- | --- |
| Selecting one XOR expanded into its neighbours and labelled every splitter branch. | Contextual selection labels only the selected component's ports and rule. | The first question is what this component does. |
| Selecting a wire exposed other ports and equations on both endpoint components. | Only the selected wire's exact source and destination values appear. | One net remains one readable relationship. |
| Selecting a switch opened full neighbouring gate explanations. | Its output, directly receiving inputs and immediate combinational results remain visible; other ports and full roads stay quiet. | Changes remain observable without an annotation cascade. |
| A floating equation and body hover repeated the visible Inspector. | The actual visible Inspector owns that explanation; ports remain labelled. Closing it restores the floating equation and body hover. | Each surface has a clear purpose. |
| A portrait Inspector could cover the selected gate's output. | Production renderer bounds include selected geometry and own port-value space; the contextual card chooses a clear position. | The selected object and values stay usable without moving the camera. |

Small unselected teaching circuits retain full explanations. **All available values** still provides deliberate broader observation. Transport focus remains separate from annotation scope: wire tones, motion, engine values and source consequences are preserved.

## Visual evidence

[Earlier selected GPU view](images/forge-signal-detail-3d-selected-1440x900.png).

| View | Desktop | Touch |
| --- | --- | --- |
| Schematic | [Selected shader](images/forge-signal-scope-2d-gate-1440x900.png) | [Selected shader](images/forge-signal-scope-2d-gate-800x1280-touch.png) |
| 2.5D | [Selected shader](images/forge-signal-scope-iso-gate-1440x900.png) | [Selected shader](images/forge-signal-scope-iso-gate-800x1280-touch.png) |
| 3D | [Selected shader](images/forge-signal-scope-3d-gate-1440x900.png) | [Selected shader](images/forge-signal-scope-3d-gate-800x1280-touch.png) |
| Source consequences | [3D source](images/forge-signal-scope-3d-source-1440x900.png) | [3D source](images/forge-signal-scope-3d-source-800x1280-touch.png) |
| Exact wire endpoints | [3D wire](images/forge-signal-scope-3d-wire-1440x900.png) | [3D wire](images/forge-signal-scope-3d-wire-800x1280-touch.png) |

Visual QA also found a compositor cutout behind opaque scrolling/sticky Inspector surfaces. The contextual card now uses one scroll owner with a 99% opaque background inherited by its sticky header; text and controls retain full opacity. Final desktop/touch scope screenshots were refreshed after that correction. The [chrome report](forge-chrome-refinement-2026-10-20.md) records the separate body/header screenshot-versus-framebuffer regression, including the final production check.

## Verification

- 94 affected unit tests across 9 files pass, covering scope, density, exact unknown observations, selected-wire endpoints, source consequences, rule eligibility, 2D value layout, projection, stable bounds publication and Inspector-aware hover.
- Forge typecheck, `pnpm lint` and `git diff --check` pass.
- Final native desktop/touch proof: **4/4 pass**, all three logical views, one worker, disposable contexts. Output: `output/playwright-signal-selection-scope-final-confirmed`.
- Selected GPU: exactly three port labels, one Inspector equation, no duplicate body hover; selection bounds and actual label rectangles clear the card. Twelve consecutive idle frames retain the same three labels and published bounds. No explicit Fit selection workaround is used.
- Closing the Inspector restores the floating equation without changing the camera or simulator. Observation modes preserve the document, edit history and paused engine state.
- Ordinary switch use changes the real receiving output between `1` and `X`; unrelated inputs, splitter outputs and recursively connected components remain quiet.
- Actual cable selection reveals exactly its two endpoints and their `0000` values, preserving the runtime and edit history.

An initial wire probe used the `.028` sleeve-label anchor elevation instead of the actual `.009` conductor centre. Correcting that native probe made the desktop free-camera wire selection pass. No wire-picking product change was made.

## Production seams

- `render/signalAnnotationScope.ts` separates full component seeds, exact wire endpoints and selective source consequences from transport neighbourhoods. Immutable project/circuit and selection identities cache the result.
- Optional `explainedParts` propagates actual Inspector visibility to both renderers. Only duplicate floating equations and explanatory body hover are suppressed; operational pin/wire feedback remains.
- Optional `onSelectionBoundsChange` reports stage-local production bounds. 2D uses a stable pre-overlay envelope from the actual pill width and candidate geometry. 3D caches geometry/projection and unions actual placed selected-port rectangles. Outward rounding and equality avoid idle React updates; no developer API drives panel placement.

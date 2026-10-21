# Workbench craft refinement — 21 October 2026

This pass makes the everyday editor quieter and makes captured signal changes easier to understand. It preserves the existing simulation, saved circuits, geometry bounds, and physical-design work.

![Refined GPU workbench](images/forge-gpu-three-stage-3d-1440x900.png)

## What changed

| Before | After | Why |
|---|---|---|
| A large prediction questionnaire occupied the GPU canvas on arrival. | A compact optional invitation opens a resumable guide. Tuck away, Escape, and Explore freely return space to the circuit. | Let people explore before committing to a lesson. |
| SVG icons and labels could stack; Run/Pause shifted nearby controls. | Horizontal controls, stable simulation-button width, and 44px header actions. | Preserve alignment and reliable targets during repeated use. |
| At 320px, slow-motion diagnostics could collide with objectives. | A separate goal column and wrapping diagnostic text share the available width. | Keep both readable across all six locales. |
| Bright cap edges competed with small port engraving. | Softer ceramic, a readable graphite skirt, quieter rims, stronger engraving, and smoother sleeves. | Give functional labels priority over decoration. |
| A frozen explanation began at an early ancestor and required sequential browsing. | Start at the selected result; follow an actual captured input cause, then return to the result. | Answer “why did this output change?” directly. |
| Opening nested recording metadata could silently restart a stopped recorder. | The outer disclosure ignores nested toggle events. | Preserve the stopped recording and its captured events. |

### Optional guidance

Guide presentation and uncommitted prediction drafts are device-local, validated on hydration, and bounded to 24 projects. They remain separate from the circuit document. Tucking and restoring do not reset the framebuffer, clock, active causal recording, or Undo history. Previously dismissed guides can reopen without receiving invented completion credit. A prediction is committed only by explicit action.

The guide yields to component inspection and supports Escape with focus return. See [picture activity behavior](forge-picture-activity.md) for its existing real-frame and optimization checks.

### Captured causes

The result-first inspector shows captured inputs and outputs with their actual high, low, bus, or unknown state. Gate inputs use readable A/B labels; custom labels are retained. An input offers navigation only when its producer was captured. The values are explicitly frozen while the live circuit can keep running.

Explicit navigation moves keyboard focus to the captured result heading. Initial automatic rendering does not steal focus. Find is disabled with an explanation when the original project/root/occurrence is unavailable. Closed history avoids its additional engine subscription and event searches; recorder lookups scan backward without copying and reversing the buffer. Hierarchical lookup respects occurrence boundaries.

The nested-disclosure regression was observed failing before the fix. Both unit and native tests now stop recording, open and close metadata, and verify that event IDs and recorder state remain unchanged.

### 3D finish

The palette's pre-lighting primary-ink contrast increased from 6.90 to 7.40 and port-ink contrast from 4.24 to 5.25. These are palette measurements, not guarantees of rendered contrast under perspective and lighting. Port engraving is slightly larger and heavier. The shared instanced sleeve has a three-step bevel, increasing its shared geometry from 60 to 124 triangles without adding per-terminal draw calls. Pin positions, cable clearance, picking, geometry extents, and logic are unchanged.

Rendered checks covered the real GPU and a fitted XOR through low/high/low input changes on desktop and touch.

## Verification

| Check | Result |
|---|---|
| Full workspace `pnpm lint` | Passed, including dependency audit, 1,604-class Forge CSS registry, Oxlint, and workspace typechecks |
| Full Forge unit suite | 137 files / 1,173 tests passed |
| Forge production build | Passed; existing large-chunk warnings remain |
| Picture/pixel native workflows | 9 passed across desktop, compact desktop, and touch tablet |
| Strengthened optional-guide native checks | 3 passed, including actual tablet taps, 44px tuck target, unchanged runtime, and draft restoration after reload |
| Editor control native checks | 2 passed; each covers 320px and all six locales, with no AX violations |
| Strengthened narrow goal/diagnostic checks | 2 passed; no overlap or clipped diagnostic text, actual objective HUD open/close |
| GPU overview and captured-cause workflows | 4 passed across desktop and touch |
| Final XOR identity and captured-cause workflows | 4 passed across desktop and touch |
| Final captured-cause screenshot checks | 2 passed after the source freeze |
| `git diff --check` | Passed |

Native tests use the real editor and simulation. The captured-cause test changes a switch through the UI, follows its recorded effect through a NOT gate, and confirms that causal navigation does not change the circuit, live values, or Undo history.

Final command logs are local:

- `.local/forge-craft-final-lint.log`
- `.local/forge-craft-final-tests.log`
- `.local/forge-craft-final-build.log`
- `.local/forge-craft-native.log`
- `.local/forge-craft-final-native.log`
- `.local/forge-causal-final-native.log`
- `.local/editor-horizontal-controls-goal-clearance-final.log`
- `.local/causal-nested-toggle-red.log`

Reproduce the principal checks from the repository root:

```sh
pnpm lint
pnpm --filter @signal-foundry/forge test --reporter=dot
pnpm --filter @signal-foundry/forge build
pnpm --filter @signal-foundry/forge exec playwright test e2e/causal-inspection.spec.ts e2e/gate-identity.spec.ts --project=chromium-1440x900 --project=chromium-800x1280-touch
```

## Evidence and limits

- [GPU workbench](images/forge-gpu-three-stage-3d-1440x900.png)
- [Captured cause on touch tablet](images/forge-causal-inspection-800x1280-touch.png)
- [320px localized controls and diagnostics](images/forge-editor-horizontal-controls-320-800x1280-touch.png)
- [Fitted XOR engraving](images/forge-xor-identity-1-1-1440x900.png)

The previously tracked intermittent fast Shift-selection miss after 3D endpoint Undo remains open as `sf-nj8.35`; this pass does not establish its cause or claim a fix. Human novice observation, learning outcomes, and professional readiness remain separate validation work. No comparative superiority or industrial sign-off is established by these tests.

Earlier logical/physical milestone evidence remains in [the preceding refinement report](forge-refinement-2026-10-21.md). KiCad/export checks from that pass were not rerun here.

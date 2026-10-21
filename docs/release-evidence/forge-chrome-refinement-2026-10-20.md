# View, construction and analysis refinement

The editor now groups dimension choices under the current View and advanced tools under Analyze. Signals and Run remain direct. Logical 3D views share one construction/camera dock with Add, Undo, Redo and a visible Fit action. The 2D toolbar retains its working Select, Hand and Wire tools. Closing analysis removes the bottom strip entirely.

The new disclosures support keyboard focus, Escape, outside dismissal and viewport placement. Camera options open above their bottom dock. Six-locale native checks verify visible and accessible labels agree and controls remain reachable at 320px.

## Evidence

These images were refreshed after the final scrolling/sticky-header paint correction. They show the full visible scene, including the previously damaged lower-right area.

| Surface | Current image |
| --- | --- |
| Touch 3D GPU and selected gate | [800×1280](images/forge-chrome-gpu-inspector-3d-800x1280-touch.png) |
| Touch 2.5D GPU and selected gate | [800×1280](images/forge-chrome-gpu-inspector-2.5d-800x1280-touch.png) |
| Compact 3D Inspector and construction/camera dock | [320px](images/forge-chrome-camera-320-3d-800x1280-touch.png) |

The native matrix performs real Add/placement, Undo/Redo, Run/Pause, Analyze/Verilog and Navigator selection. It checks selected-component Inspector coexistence with camera recovery, viewport bounds, six locales and accessibility. The matrix completed **9 passed, 1 intentional desktop skip**; the skip is the touch-only compositor case. After the final header paint correction, the extended GPU case passed again across 2.5D and 3D, and the touch 3D workflow passed again to refresh the compact image.

The compositor regression compares page screenshot pixels with the opaque WebGL framebuffer at exposed points in the mirrored footprints of both the Inspector body and sticky header. It first reproduced the body defect, then caught the remaining header defect: screenshot `[11,13,18,255]` versus framebuffer `[24,32,39,255]`, a maximum channel difference of 21. After the contextual scroll surface became slightly translucent and its sticky header inherited that surface, the extended test passed. Text and controls retain full opacity; simulation, camera and renderer settings are unchanged.

## Reproduction

Maintained tests:

```sh
FORGE_PLAYWRIGHT_REUSE_SERVER=1 pnpm --filter @signal-foundry/forge exec playwright test e2e/chrome-subtraction.spec.ts e2e/editor-chrome-refinement.spec.ts --project=chromium-1440x900 --project=chromium-800x1280-touch
```

The GPU-only case uses public controls and twelve consecutive stable public selection-bound frames; it does not require development runtime hooks and can run against a production-preview Playwright configuration.

Local proof logs:

- `/tmp/forge-chrome-subtraction-final-surface.log` — matrix: 9 passed, 1 skipped.
- `/tmp/forge-chrome-gpu-header-red.log` — maintained header regression reproduced before the correction.
- `/tmp/forge-chrome-gpu-header-green.log` — final body/header GPU regression: 1 passed.
- `/tmp/forge-chrome-final-320-header.log` — final touch 3D workflow and six-locale 320px proof: 1 passed.

Focused unit checks passed 17 tests across `editorChrome.test.tsx`, `CameraDock3D.test.tsx` and `SignalToggle.test.tsx`. Scoped Oxlint and `git diff --check` passed. Workspace lint, aggregate tests and build are recorded in the parent [focused-workbench report](forge-focused-workbench-2026-10-20.md).

The isolated diagnostic scripts live only in ignored `.local/`; they supplied attribution evidence, not final acceptance results. The maintained GPU case uses the real product surface without injected CSS. All proof browser contexts were closed before releasing the GL slot.

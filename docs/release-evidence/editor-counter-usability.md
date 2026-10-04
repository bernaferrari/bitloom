# Counter workflow, recovery, and visual refinement

Reviewed on 2026-09-22 using the local production preview.

## Workflow exercised

The browser journey assembles the four-bit counter, predicts its outputs, steps rising and falling clock edges through all 16 states, folds it into a reusable chip, checks the folded behavior, connects the live display, and revisits the saved circuits. This exercises the application's assembly action rather than claiming every counter gate was manually placed.

## Findings and fixes

| Before | After | Why |
| --- | --- | --- |
| Cancelling a pointer over a valid pin created a wire. | Pointer cancellation and window blur clear the wiring gesture without committing. | OS interruptions must not silently edit the circuit. |
| Long component names painted across pins and wires. | Measured ellipsis with full names retained in the inspector and accessible tree. Short gate mnemonics remain intact. | Dense circuits need contained, readable labels. |
| Wire labels sat on a bend or endpoint and used estimated text widths. | Labels use segment centers, measured widths, bounded lengths, and zoom-aware text. | Net names should not obscure terminals or shrink indefinitely. |
| Generated counter connections were diagonal. | Right-angle routing, including separate register feedback lanes. | The circuit's connections are easier to follow. |
| Fit used the entire canvas, including space behind floating panels. | Fit excludes side panels and clock controls; portrait layouts use the full-width area above the clock. Structural contract guides do not inflate an unselected board's fit. | Framing should reveal the circuit. |
| Clock, next-action, and navigation controls overlapped. | Separate vertical lanes with explicit portrait checks. | Important controls must remain reachable. |
| A large unlock card obscured the circuit indefinitely. | Compact, expandable, dismissible notice; dismissal survives simulation updates. | Secondary guidance should not dominate the workspace. |
| Light mode reset on reload and controls faded through low-contrast states. | Theme preference persists and palette switches suppress transitions. | Appearance should be predictable and coordinated. |
| Mission failure and diagnostic text used background tokens as foreground colors. | Foreground tokens in the affected mission, ERC, explanation, import-report, and CMOS-warning surfaces. | Important guidance must remain readable in both themes. |

## Validation

- Production build, TypeScript, bundle-budget, UI-source-contract, editor-UI-quality, and whitespace checks passed during this pass.
- Renderer: 33 tests passed. Camera/visible-workspace/routing/visual-mission unit checks: 13 passed.
- Rendered status/coach/chrome tests and targeted diagnostic/explanation/share tests passed.
- Desktop browser checks passed for theme persistence; magnetic wiring including invalid targets, Escape, pointer cancellation, window blur, and undo; interrupted Alt-drag, deletion, undo/redo, and reload; wire rerouting, naming, junction movement, and persistence.
- Five workspace-state checks passed: offline backup, read-only boundaries, large-document persistence, reopen, hydration boundaries, and IndexedDB failure with backup export/import and retry.
- Tablet-emulated theme, 44px touch wiring, and overlay checks passed at 800×1280. The counter journey additionally inspects 1024×768 and 800×1280 layouts.
- Automated light-mode contrast checking passed on the mission result/guidance block.
- Manual inspection covered light/dark counter screenshots, nested-chip and display output, a narrow 586px Studio, and long-name editing/undo through the real inspector.
- Production 10,000-component benchmark: hydration 616 ms; frame p95 5 ms; zero sampled jank; retained heap 47 MiB; wire mutation p95 2.9 ms; undo 3.3 ms.

The pointer-cancel and theme-reload regressions were observed failing before their fixes. Appearance snapshots were manually inspected, not blindly promoted to baselines. This is focused Chromium/browser-emulation evidence, not a full repository-suite, physical-device, or Figma-parity claim.

Final screenshots: [light-mode counter](images/editor-counter-light-refined.png) and [portrait counter workspace](images/editor-counter-tablet-refined.png).

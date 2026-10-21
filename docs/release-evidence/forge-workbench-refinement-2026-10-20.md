# Workbench refinement — 2026-10-20

This pass makes the existing circuit workbench more dependable to build in and easier to understand. It does not establish professional electronics readiness or competitive parity from automated checks.

| Before | After | Why |
| --- | --- | --- |
| Displaced 3D values could appear to belong to a neighboring port | Collision-aware placement prefers the nearest free position; quiet dashed leaders end at the actual cable sleeves | Keep each visible value associated with its physical connection |
| Flat wire segments and flat disk joins fought for the same depth at bends | Shallow oval conductors with curved joints follow the existing routes | Remove stippling while preserving net identity, routing height, sleeve clearance, and depth testing |
| Selected buses and enlarged preview wires could intersect sleeve walls | A shared width limit derives from the actual opening, bevel, and clearance margin; single bits remain narrower | Keep the conductor inside its connection in every visual state |
| Hidden gate variants could retain collapsed visibility bounds and disappear when shown in close-up | Changed instance transforms invalidate their bounds; unchanged transforms remain untouched | Keep gate identity visible when the output changes |
| A copied chip could lose its nested definitions in another project | Paste carries the reachable chip graph, remaps imported identities, and preserves destination definitions | Reusable machines remain functional across documents |
| Duplicate and Alt-drag replaced the user's explicit Copy | Duplication uses a separate snapshot | Copy remains predictable during repeated building |
| Pasting a chip inside its own definition could produce a circuit the engine skipped | Paste checks the effective dependency graph and explains why a recursive placement is blocked | Protect the working circuit and preserve the clipboard for a valid placement |
| SVG pointer capture retargeted double-clicks to the canvas root | The handler resolves the actual hit inside that same SVG when needed | Double-click opens a chip or edits a note; empty-canvas Quick Add still works |
| Long chip names crowded the central body and its port labels | Captions fit the available geometry and yield to ports when necessary | Keep connections readable without changing the full definition name |
| The first-pixel guide could ignore broken addresses or write controls | Guidance observes the actual engine and points to the affected screen connections | Recover from experiments without secretly rebuilding the learner's circuit |
| Lesson controls and accessible names fell back to English | The entry and guide share typed copy in all six supported locales | Keep the first route consistent for readers and assistive technology |
| Completion checkmarks could disappear after experimentation | Earned discoveries remain checked; current repair guidance stays live | Encourage exploration without withdrawing credit |
| The optional memory prediction could run when there was no visible change to observe | It requires a stored pixel and a high live signal, then waits for the real result | The experiment demonstrates persistence rather than declaring it |
| The lesson thumbnail stopped after 256 pixels and could overflow at larger resolutions | It renders the complete framebuffer with a smaller gap for dense screens | Keep the preview faithful through the supported 32×32 resolution |
| The first Show panels click could do nothing in a wide lesson | The toggle uses the same default as the rendered panels | A visible control responds on its first activation |
| A fresh project with reused part IDs could inherit inputs and pixels | Runtime state is scoped to project and circuit identity | Fresh machines start fresh; edits to the current machine preserve its state |

## Browser evidence

- [3D GPU close-up, desktop](images/forge-gpu-sleeve-callouts-1440x900.png) and [touch](images/forge-gpu-sleeve-callouts-800x1280-touch.png).
- Gate engraving remains rendered at low, high, and low again: [desktop final low](images/forge-xor-identity-2-0-1440x900.png) and [touch final low](images/forge-xor-identity-2-0-800x1280-touch.png).
- [Composed chip paste, desktop](images/forge-clipboard-composed-1440x900.png) and [touch](images/forge-clipboard-composed-800x1280-touch.png).
- [Recursive-paste explanation](images/forge-clipboard-recursion-guard-1440x900.png); the same test subsequently pastes the preserved copy outside the chip and undoes it.
- First-pixel recovery in [French desktop](images/forge-first-pixel-recovery-fr-1440x900.png), [French touch](images/forge-first-pixel-recovery-fr-800x1280-touch.png), [Simplified Chinese desktop](images/forge-first-pixel-recovery-zh-CN-1440x900.png), and [Simplified Chinese touch](images/forge-first-pixel-recovery-zh-CN-800x1280-touch.png).
- Full 32×32 memory at [desktop](images/forge-first-pixel-32x32-1440x900.png) and [touch](images/forge-first-pixel-32x32-800x1280-touch.png), including the final pixel at (31, 31).

The clipboard journeys use real file import, copy, paste, input changes, undo, and redo. Recovery journeys create and repair real connections and retain earned progress. The 3D checks project the real pin locations and verify label association, bounds, and separation. Root also manually verified the lesson's first panel toggle and keyboard wiring through the native browser UI.

All final desktop/touch signal-callout and gate-identity journeys passed on the final geometry. The identity test probes rendered lettering, rather than only mesh flags or simulator values, and checks unchanged camera framing, document, and history through native input changes. One touch run saw a framing reset during development hot reload; the isolated rerun on frozen source passed with the original camera assertion intact. French and Simplified Chinese lesson journeys and clipboard desktop/touch journeys reported no accessibility violations or page errors.

Reproducible browser checks are in `apps/forge/e2e/clipboard-refinement.spec.ts`, `recursive-paste.spec.ts`, `first-pixel-recovery.spec.ts`, `signal-callouts.spec.ts`, and `gate-identity.spec.ts`. Run with the Forge development server on port 5180 and `FORGE_PLAYWRIGHT_REUSE_SERVER=1`. Desktop evidence uses the `chromium-1440x900` project; touch evidence uses `chromium-800x1280-touch`.

## Aggregate verification

- `pnpm lint` passed. The exact CSS registry contains 1,472 Forge classes; no lint rule was disabled. Existing repository warnings remain.
- `pnpm --filter @signal-foundry/forge exec vitest run src --maxWorkers=2` passed: **847 tests in 90 files**.
- `pnpm build:forge` passed, including the Forge typecheck. The existing large-chunk advisory remains.
- `git diff --check` passed.
- The production preview serves successfully at `http://127.0.0.1:4173/`.

Root manually opened the production build, ran and paused the GPU example, switched to 3D, inspected the shader through keyboard component navigation, and fitted the selection. The final native screenshot confirmed the XOR4 engraving, smooth conductors, physical sleeves, attached port values, and matching Inspector equation. The preview is left on that close-up.

Full logs are in `.local/forge-refinement-2026-10-20-final-{lint,tests,build}.log`.

The 3D conductors are a visual language for digital nets. They do not simulate current, charge transport, or component fabrication. Human novice observation and larger engineering workflows remain necessary product validation.

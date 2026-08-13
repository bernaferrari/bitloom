# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8524 | `apps/web/src/editor/CircuitStudioApp.tsx:659-9182` |
| 2 | jsx | `ErrorBoundary` | 1422 | `apps/web/src/editor/CircuitStudioApp.tsx:7759-9180` |
| 3 | jsx | `div[data-hydration-state]` | 1385 | `apps/web/src/editor/CircuitStudioApp.tsx:7794-9178` |
| 4 | jsx | `div[data-board-surface]` | 533 | `apps/web/src/editor/CircuitStudioApp.tsx:8166-8698` |
| 5 | jsx | `StudioRightRail` | 408 | `apps/web/src/editor/CircuitStudioApp.tsx:8704-9111` |
| 6 | function | `anonymous` | 361 | `apps/web/src/editor/CircuitStudioApp.tsx:3383-3743` |
| 7 | jsx | `StudioDesignRailSurface` | 263 | `apps/web/src/editor/CircuitStudioApp.tsx:8847-9109` |
| 8 | function | `onPointerDown` | 227 | `apps/web/src/editor/CircuitStudioApp.tsx:4459-4685` |
| 9 | function | `runSimSync` | 183 | `apps/web/src/editor/CircuitStudioApp.tsx:3109-3291` |
| 10 | function | `refresh` | 169 | `apps/web/src/editor/CircuitStudioApp.tsx:2592-2760` |

## Extraction order

1. Right design rail: typed tab policy and active-tab visibility now live behind `StudioDesignRailSurface`; finish moving panel-model assembly and callback ownership behind typed factories while keeping document state and commands in the editor owner.
2. Board surface: `BoardRescueSurface` and `BoardCoachSurface` now own empty-board, progress, recovery, wire, hierarchy, factory, sequential, path, and lab-coach composition; keep renderer and document ownership in the editor owner.
3. Event lifetime: platform setup/WASM/menu lifecycle now lives behind `workspace/studioPlatform.ts`; pointer mode precedence now lives in `workspace/pointerRouting.ts`; reusable circuit loading now lives in `workspace/circuitLibrary.ts`; post-document mission/starter/version restore now lives in `workspace/studioWorkspaceHydration.ts`; recovery/coaching composition now lives behind `StudioRecoverySurface`; pointer-down precedence and selection-start geometry now live behind `workspace/pointerDownSelection.ts`; the shared platform/runtime/canvas teardown boundary now lives in `workspace/studioEditorMount.ts`; move the remaining anonymous runtime/mount assembly into framework-free coordinators with explicit cleanup.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, backend execution routing, and result presentation now live behind `simulation/controller.ts`, `simulation/run.ts`, and typed presentation adapters; keep the remaining UI feedback and mission assembly in typed adapters and remove the last callback-heavy regions.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

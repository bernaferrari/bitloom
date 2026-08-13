# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8396 | `apps/web/src/editor/CircuitStudioApp.tsx:657-9052` |
| 2 | jsx | `ErrorBoundary` | 1409 | `apps/web/src/editor/CircuitStudioApp.tsx:7642-9050` |
| 3 | jsx | `div[data-hydration-state]` | 1372 | `apps/web/src/editor/CircuitStudioApp.tsx:7677-9048` |
| 4 | jsx | `StudioBoardSurface` | 531 | `apps/web/src/editor/CircuitStudioApp.tsx:8050-8580` |
| 5 | jsx | `StudioRightRail` | 396 | `apps/web/src/editor/CircuitStudioApp.tsx:8586-8981` |
| 6 | function | `anonymous` | 366 | `apps/web/src/editor/CircuitStudioApp.tsx:3381-3746` |
| 7 | jsx | `StudioDesignRailSurface` | 251 | `apps/web/src/editor/CircuitStudioApp.tsx:8729-8979` |
| 8 | function | `runSimSync` | 183 | `apps/web/src/editor/CircuitStudioApp.tsx:3107-3289` |
| 9 | function | `refresh` | 169 | `apps/web/src/editor/CircuitStudioApp.tsx:2590-2758` |
| 10 | function | `completeMissionFoundry` | 164 | `apps/web/src/editor/CircuitStudioApp.tsx:2897-3060` |

## Extraction order

1. Right design rail: typed tab policy and active-tab visibility now live behind `StudioDesignRailSurface`; finish moving panel-model assembly and callback ownership behind typed factories while keeping document state and commands in the editor owner.
2. Board surface: `StudioBoardSurface` now owns the board wrapper, interaction metadata, and pointer-dismiss boundary; `BoardRescueSurface` and `BoardCoachSurface` own empty-board, progress, recovery, wire, hierarchy, factory, sequential, path, and lab-coach composition. Move the remaining inline canvas and overlay child assembly only when typed view ports preserve ownership and testability; keep renderer and document ownership in the editor owner.
3. Event lifetime: platform setup/WASM/menu lifecycle now lives behind `workspace/studioPlatform.ts`; pointer mode precedence now lives in `workspace/pointerRouting.ts`; reusable circuit loading now lives in `workspace/circuitLibrary.ts`; post-document mission/starter/version restore now lives in `workspace/studioWorkspaceHydration.ts`; recovery/coaching composition now lives behind `StudioRecoverySurface`; complete pointer-down precedence now lives behind `workspace/pointerDownController.ts`, with selection geometry/effects in `workspace/pointerDownSelection.ts` and `workspace/pointerDownEffects.ts`; runtime owner bootstrap and the shared platform/runtime/canvas teardown boundary now live behind `workspace/studioRuntimeBootstrap.ts` and `workspace/studioEditorMount.ts`; move the remaining anonymous runtime/mount assembly into framework-free coordinators with explicit cleanup.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, backend execution routing, and result presentation now live behind `simulation/controller.ts`, `simulation/run.ts`, and typed presentation adapters; keep the remaining UI feedback and mission assembly in typed adapters and remove the last callback-heavy regions.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

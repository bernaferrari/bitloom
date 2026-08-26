# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8439 | `apps/web/src/editor/CircuitStudioApp.tsx:665-9103` |
| 2 | jsx | `ErrorBoundary` | 1384 | `apps/web/src/editor/CircuitStudioApp.tsx:7718-9101` |
| 3 | jsx | `div[data-hydration-state]` | 1347 | `apps/web/src/editor/CircuitStudioApp.tsx:7753-9099` |
| 4 | jsx | `StudioBoardSurface` | 533 | `apps/web/src/editor/CircuitStudioApp.tsx:8127-8659` |
| 5 | jsx | `StudioRightRail` | 368 | `apps/web/src/editor/CircuitStudioApp.tsx:8665-9032` |
| 6 | function | `anonymous` | 366 | `apps/web/src/editor/CircuitStudioApp.tsx:3291-3656` |
| 7 | jsx | `StudioDesignRailSurface` | 223 | `apps/web/src/editor/CircuitStudioApp.tsx:8808-9030` |
| 8 | function | `runSimSync` | 205 | `apps/web/src/editor/CircuitStudioApp.tsx:2995-3199` |
| 9 | jsx | `BoardInteractionOverlays` | 164 | `apps/web/src/editor/CircuitStudioApp.tsx:8495-8658` |
| 10 | function | `runMissionCheck` | 160 | `apps/web/src/editor/CircuitStudioApp.tsx:6025-6184` |

## Extraction order

1. Right design rail: typed tab policy and active-tab visibility live behind `StudioDesignRailSurface`; architecture/share callback ownership and chrome assembly live behind `designRailSurfaceModel.ts`. Keep document state and commands in the editor owner.
2. Board surface: `StudioBoardSurface` now owns the board wrapper, interaction metadata, and pointer-dismiss boundary; `BoardRescueSurface` and `BoardCoachSurface` own empty-board, progress, recovery, wire, hierarchy, factory, sequential, path, and lab-coach composition. Move the remaining inline canvas and overlay child assembly only when typed view ports preserve ownership and testability; keep renderer and document ownership in the editor owner.
3. Event lifetime: platform setup/WASM/menu lifecycle now lives behind `workspace/studioPlatform.ts`; pointer mode precedence now lives in `workspace/pointerRouting.ts`; reusable circuit loading now lives in `workspace/circuitLibrary.ts`; post-document mission/starter/version restore now lives in `workspace/studioWorkspaceHydration.ts`; recovery/coaching composition now lives behind `StudioRecoverySurface`; complete pointer-down precedence now lives behind `workspace/pointerDownController.ts`, with selection geometry/effects in `workspace/pointerDownSelection.ts` and `workspace/pointerDownEffects.ts`; runtime owner bootstrap and the shared platform/runtime/canvas teardown boundary now live behind `workspace/studioRuntimeBootstrap.ts` and `workspace/studioEditorMount.ts`; document snapshot, scene construction, renderer commit, presence synchronization, and refresh profiling now live behind `workspace/studioRefresh.ts`; move the remaining anonymous runtime/mount assembly into framework-free coordinators with explicit cleanup.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, backend execution routing, and result presentation now live behind `simulation/controller.ts`, `simulation/run.ts`, and typed presentation adapters. Mission foundry gate view now lives behind `features/missionCompletionApply.ts`. Keep remaining UI feedback in typed adapters and remove the last callback-heavy regions.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

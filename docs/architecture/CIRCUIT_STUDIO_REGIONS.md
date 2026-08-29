# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

## CircuitStudioApp.tsx

| Rank | Kind     | Region              | Lines | Source range                                         |
| ---: | -------- | ------------------- | ----: | ---------------------------------------------------- |
|    1 | function | `CircuitStudio`     |  3397 | `apps/web/src/editor/CircuitStudioApp.tsx:497-3893`  |
|    2 | jsx      | `CircuitStudioView` |   365 | `apps/web/src/editor/CircuitStudioApp.tsx:3527-3891` |
|    3 | function | `anonymous`         |    47 | `apps/web/src/editor/CircuitStudioApp.tsx:1400-1446` |
|    4 | function | `anonymous`         |    45 | `apps/web/src/editor/CircuitStudioApp.tsx:1756-1800` |
|    5 | function | `anonymous`         |    42 | `apps/web/src/editor/CircuitStudioApp.tsx:1160-1201` |
|    6 | function | `anonymous`         |    39 | `apps/web/src/editor/CircuitStudioApp.tsx:1162-1200` |
|    7 | function | `anonymous`         |    39 | `apps/web/src/editor/CircuitStudioApp.tsx:1407-1445` |
|    8 | function | `anonymous`         |    38 | `apps/web/src/editor/CircuitStudioApp.tsx:1097-1134` |
|    9 | function | `fitCircuitToView`  |    38 | `apps/web/src/editor/CircuitStudioApp.tsx:2863-2900` |
|   10 | function | `nearestPin`        |    35 | `apps/web/src/editor/CircuitStudioApp.tsx:1854-1888` |

## CircuitStudioView.tsx

| Rank | Kind     | Region                      | Lines | Source range                                        |
| ---: | -------- | --------------------------- | ----: | --------------------------------------------------- |
|    1 | function | `CircuitStudioView`         |   781 | `apps/web/src/editor/CircuitStudioView.tsx:45-825`  |
|    2 | jsx      | `ErrorBoundary`             |   411 | `apps/web/src/editor/CircuitStudioView.tsx:413-823` |
|    3 | jsx      | `div[data-hydration-state]` |   374 | `apps/web/src/editor/CircuitStudioView.tsx:448-821` |
|    4 | jsx      | `StudioBoardSurface`        |   113 | `apps/web/src/editor/CircuitStudioView.tsx:544-656` |
|    5 | jsx      | `StudioRightRail`           |   109 | `apps/web/src/editor/CircuitStudioView.tsx:661-769` |
|    6 | jsx      | `StudioBoardChrome`         |   104 | `apps/web/src/editor/CircuitStudioView.tsx:551-654` |
|    7 | jsx      | `StudioDesignRailSurface`   |   103 | `apps/web/src/editor/CircuitStudioView.tsx:665-767` |
|    8 | jsx      | `StudioAppDialogs`          |    50 | `apps/web/src/editor/CircuitStudioView.tsx:771-820` |
|    9 | jsx      | `Show`                      |    29 | `apps/web/src/editor/CircuitStudioView.tsx:507-535` |
|   10 | jsx      | `div[data-scaffold-banner]` |    27 | `apps/web/src/editor/CircuitStudioView.tsx:508-534` |

## Extraction order

1. Right design rail: typed tab policy and active-tab visibility live behind `StudioDesignRailSurface`; architecture/share callback ownership and chrome assembly live behind `designRailSurfaceModel.ts`. Keep document state and commands in the editor owner.
2. Board surface: `StudioBoardSurface` now owns the board wrapper, interaction metadata, and pointer-dismiss boundary; `BoardRescueSurface` and `BoardCoachSurface` own empty-board, progress, recovery, wire, hierarchy, factory, sequential, path, and lab-coach composition. Move the remaining inline canvas and overlay child assembly only when typed view ports preserve ownership and testability; keep renderer and document ownership in the editor owner.
3. Event lifetime: platform setup/WASM/menu lifecycle now lives behind `workspace/studioPlatform.ts`; pointer mode precedence now lives in `workspace/pointerRouting.ts`; reusable circuit loading now lives in `workspace/circuitLibrary.ts`; post-document mission/starter/version restore now lives in `workspace/studioWorkspaceHydration.ts`; recovery/coaching composition now lives behind `StudioRecoverySurface`; complete pointer-down precedence now lives behind `workspace/pointerDownController.ts`, with selection geometry/effects in `workspace/pointerDownSelection.ts` and `workspace/pointerDownEffects.ts`; runtime owner bootstrap and the shared platform/runtime/canvas teardown boundary now live behind `workspace/studioRuntimeBootstrap.ts` and `workspace/studioEditorMount.ts`; document snapshot, scene construction, renderer commit, presence synchronization, and refresh profiling now live behind `workspace/studioRefresh.ts`; move the remaining anonymous runtime/mount assembly into framework-free coordinators with explicit cleanup.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, backend execution routing, and result presentation now live behind `simulation/controller.ts`, `simulation/run.ts`, and typed presentation adapters. Mission foundry gate view now lives behind `features/missionCompletionApply.ts`. Keep remaining UI feedback in typed adapters and remove the last callback-heavy regions.
5. Plan 002 (8.5 maintainability push): the view shell's render sections now live behind `viewRailSections.tsx` (`StudioLeftRailSection`, `StudioTopBarSection`) and `viewPanelSections.tsx` (`StudioBoardOverlaysSection`, `StudioMissionPanelSection`) — verbatim JSX moves with props typed as `Pick` of the existing `CircuitStudioViewCtx`/`StudioViewActionSlices`. App wiring clusters now live behind `studioKeyboardWiring.ts` (keyboard-owner ports from the session bag plus late camera/selection deps), `studioClearAdvance.ts` (post-clear auto-advance countdown, Enter-to-advance listener, and stay-on-clear gating), `studioAchievementActions.ts` (achievement unlock/toast actions plus the `cs:achievement` desktop bridge), and `studioSimDiagnostics.ts` (probe rows, observed-value dataset, and `__csFit`/`__csDebugBoard` QA hooks). The App ctx assembly and `StudioBoardChrome`/`StudioDesignRailSurface` wiring remain in the owners.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

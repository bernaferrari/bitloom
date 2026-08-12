# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8782 | `apps/web/src/editor/CircuitStudioApp.tsx:666-9447` |
| 2 | jsx | `ErrorBoundary` | 1654 | `apps/web/src/editor/CircuitStudioApp.tsx:7792-9445` |
| 3 | jsx | `div[data-hydration-state]` | 1617 | `apps/web/src/editor/CircuitStudioApp.tsx:7827-9443` |
| 4 | jsx | `div[data-board-surface]` | 748 | `apps/web/src/editor/CircuitStudioApp.tsx:8199-8946` |
| 5 | jsx | `StudioRightRail` | 425 | `apps/web/src/editor/CircuitStudioApp.tsx:8952-9376` |
| 6 | function | `anonymous` | 360 | `apps/web/src/editor/CircuitStudioApp.tsx:3433-3792` |
| 7 | jsx | `DesignRailPanels` | 263 | `apps/web/src/editor/CircuitStudioApp.tsx:9112-9374` |
| 8 | function | `onPointerDown` | 245 | `apps/web/src/editor/CircuitStudioApp.tsx:4508-4752` |
| 9 | function | `runSimSync` | 183 | `apps/web/src/editor/CircuitStudioApp.tsx:3125-3307` |
| 10 | function | `completeMissionFoundry` | 173 | `apps/web/src/editor/CircuitStudioApp.tsx:2906-3078` |

## Extraction order

1. Right design rail: typed tab policy is extracted; finish mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Board surface: typed interaction overlay composition is extracted; move remaining coaching/configuration assembly behind typed ports while keeping renderer and document ownership in the editor owner.
3. Event lifetime: platform setup/WASM/menu lifecycle now lives behind `workspace/studioPlatform.ts`; pointer mode precedence now lives in `workspace/pointerRouting.ts`; reusable circuit loading now lives in `workspace/circuitLibrary.ts`; post-document mission/starter/version restore now lives in `workspace/studioWorkspaceHydration.ts`; move the remaining anonymous runtime/mount setup into framework-free lifecycle coordinators with explicit cleanup.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, backend execution routing, and result presentation now live behind `simulation/controller.ts`, `simulation/run.ts`, and typed presentation adapters; keep the remaining UI feedback and mission assembly in typed adapters and remove the last callback-heavy regions.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8884 | `apps/web/src/editor/CircuitStudioApp.tsx:663-9546` |
| 2 | jsx | `ErrorBoundary` | 1654 | `apps/web/src/editor/CircuitStudioApp.tsx:7891-9544` |
| 3 | jsx | `div[data-hydration-state]` | 1617 | `apps/web/src/editor/CircuitStudioApp.tsx:7926-9542` |
| 4 | jsx | `div[data-board-surface]` | 748 | `apps/web/src/editor/CircuitStudioApp.tsx:8298-9045` |
| 5 | function | `anonymous` | 426 | `apps/web/src/editor/CircuitStudioApp.tsx:3435-3860` |
| 6 | jsx | `StudioRightRail` | 425 | `apps/web/src/editor/CircuitStudioApp.tsx:9051-9475` |
| 7 | jsx | `DesignRailPanels` | 263 | `apps/web/src/editor/CircuitStudioApp.tsx:9211-9473` |
| 8 | function | `onPointerDown` | 239 | `apps/web/src/editor/CircuitStudioApp.tsx:4576-4814` |
| 9 | function | `runSimSync` | 217 | `apps/web/src/editor/CircuitStudioApp.tsx:3127-3343` |
| 10 | function | `completeMissionFoundry` | 173 | `apps/web/src/editor/CircuitStudioApp.tsx:2908-3080` |

## Extraction order

1. Right design rail: typed tab policy is extracted; finish mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Board surface: typed interaction overlay composition is extracted; move remaining coaching/configuration assembly behind typed ports while keeping renderer and document ownership in the editor owner.
3. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup; semantic placement/insertion/wiring actions, document hydration, and canvas lifetime now live behind typed ports.
4. Simulation lifecycle: run orchestration, cancellation, backend session ownership, and result presentation now live behind `simulation/controller.ts`; keep the remaining UI feedback and mission assembly in typed adapters and remove the last callback-heavy regions.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

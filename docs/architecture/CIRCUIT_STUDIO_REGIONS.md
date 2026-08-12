# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9337 | `apps/web/src/editor/CircuitStudioApp.tsx:684-10020` |
| 2 | jsx | `ErrorBoundary` | 1828 | `apps/web/src/editor/CircuitStudioApp.tsx:8191-10018` |
| 3 | jsx | `div[data-hydration-state]` | 1791 | `apps/web/src/editor/CircuitStudioApp.tsx:8226-10016` |
| 4 | jsx | `div[data-board-surface]` | 879 | `apps/web/src/editor/CircuitStudioApp.tsx:8598-9476` |
| 5 | function | `anonymous` | 470 | `apps/web/src/editor/CircuitStudioApp.tsx:3610-4079` |
| 6 | jsx | `StudioRightRail` | 468 | `apps/web/src/editor/CircuitStudioApp.tsx:9482-9949` |
| 7 | function | `completeMissionFoundry` | 311 | `apps/web/src/editor/CircuitStudioApp.tsx:2927-3237` |
| 8 | function | `onPointerDown` | 299 | `apps/web/src/editor/CircuitStudioApp.tsx:4795-5093` |
| 9 | jsx | `DesignRailPanels` | 266 | `apps/web/src/editor/CircuitStudioApp.tsx:9682-9947` |
| 10 | function | `runSimSync` | 235 | `apps/web/src/editor/CircuitStudioApp.tsx:3284-3518` |

## Extraction order

1. Right design rail: finish moving mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Mission completion: extract the 311-line progression controller with explicit persistence, mastery, unlock, and toast ports.
3. Board surface: extract the remaining canvas composition around a typed scene/pointer contract; keep renderer and document ownership in the editor owner.
4. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

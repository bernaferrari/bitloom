# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8907 | `apps/web/src/editor/CircuitStudioApp.tsx:668-9574` |
| 2 | jsx | `ErrorBoundary` | 1654 | `apps/web/src/editor/CircuitStudioApp.tsx:7919-9572` |
| 3 | jsx | `div[data-hydration-state]` | 1617 | `apps/web/src/editor/CircuitStudioApp.tsx:7954-9570` |
| 4 | jsx | `div[data-board-surface]` | 748 | `apps/web/src/editor/CircuitStudioApp.tsx:8326-9073` |
| 5 | function | `anonymous` | 435 | `apps/web/src/editor/CircuitStudioApp.tsx:3454-3888` |
| 6 | jsx | `StudioRightRail` | 425 | `apps/web/src/editor/CircuitStudioApp.tsx:9079-9503` |
| 7 | jsx | `DesignRailPanels` | 263 | `apps/web/src/editor/CircuitStudioApp.tsx:9239-9501` |
| 8 | function | `onPointerDown` | 239 | `apps/web/src/editor/CircuitStudioApp.tsx:4604-4842` |
| 9 | function | `runSimSync` | 231 | `apps/web/src/editor/CircuitStudioApp.tsx:3132-3362` |
| 10 | function | `completeMissionFoundry` | 173 | `apps/web/src/editor/CircuitStudioApp.tsx:2913-3085` |

## Extraction order

1. Right design rail: typed tab policy is extracted; finish mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Board surface: typed interaction overlay composition is extracted; move remaining coaching/configuration assembly behind typed ports while keeping renderer and document ownership in the editor owner.
3. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup; semantic placement/insertion/wiring actions, document hydration, and canvas lifetime now live behind typed ports.
4. Simulation lifecycle: run orchestration and mission feedback policy are characterized; move execution and cancellation behind an injected controller after the result-presentation boundary is fully routed.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

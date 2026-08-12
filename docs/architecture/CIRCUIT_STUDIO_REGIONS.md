# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9463 | `apps/web/src/editor/CircuitStudioApp.tsx:681-10143` |
| 2 | jsx | `ErrorBoundary` | 1998 | `apps/web/src/editor/CircuitStudioApp.tsx:8144-10141` |
| 3 | jsx | `div[data-hydration-state]` | 1961 | `apps/web/src/editor/CircuitStudioApp.tsx:8179-10139` |
| 4 | jsx | `div[data-board-surface]` | 879 | `apps/web/src/editor/CircuitStudioApp.tsx:8551-9429` |
| 5 | jsx | `Show` | 638 | `apps/web/src/editor/CircuitStudioApp.tsx:9435-10072` |
| 6 | jsx | `aside[aria-label]` | 636 | `apps/web/src/editor/CircuitStudioApp.tsx:9436-10071` |
| 7 | function | `anonymous` | 470 | `apps/web/src/editor/CircuitStudioApp.tsx:3607-4076` |
| 8 | jsx | `Show` | 317 | `apps/web/src/editor/CircuitStudioApp.tsx:9440-9756` |
| 9 | jsx | `MissionPreludeRail` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:9442-9754` |
| 10 | jsx | `DesignRailPanels` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:9758-10070` |

## Extraction order

1. Right design rail: complete the typed `DesignRailPanels` boundary; keep state and command callbacks in the editor owner.
2. Board surface: extract the remaining canvas composition around a typed scene/pointer contract; keep renderer and document ownership in the editor owner.
3. Canvas overlays: consolidate remaining mission/result/diagnostic composition behind typed presentation components.
4. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

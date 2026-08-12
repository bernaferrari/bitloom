# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9727 | `apps/web/src/editor/CircuitStudioApp.tsx:700-10426` |
| 2 | jsx | `ErrorBoundary` | 2133 | `apps/web/src/editor/CircuitStudioApp.tsx:8292-10424` |
| 3 | jsx | `div[data-hydration-state]` | 2096 | `apps/web/src/editor/CircuitStudioApp.tsx:8327-10422` |
| 4 | jsx | `div[data-board-surface]` | 872 | `apps/web/src/editor/CircuitStudioApp.tsx:8841-9712` |
| 5 | jsx | `Show` | 638 | `apps/web/src/editor/CircuitStudioApp.tsx:9718-10355` |
| 6 | jsx | `aside[aria-label]` | 636 | `apps/web/src/editor/CircuitStudioApp.tsx:9719-10354` |
| 7 | function | `anonymous` | 560 | `apps/web/src/editor/CircuitStudioApp.tsx:3665-4224` |
| 8 | jsx | `Show` | 317 | `apps/web/src/editor/CircuitStudioApp.tsx:9723-10039` |
| 9 | jsx | `MissionPreludeRail` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:9725-10037` |
| 10 | jsx | `DesignRailPanels` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:10041-10353` |

## Extraction order

1. Post-boss mission coach: keep its typed mission feature controllers separate from presentation surfaces.
2. Right design rail: complete the typed `DesignRailPanels` boundary; keep state and command callbacks in the editor owner.
3. Board overlays: keep recovery, mission result, guidance, and diagnostics in typed presentation components.
4. Canvas workspace shell: move the remaining board composition only after overlay ownership and document commands have stable boundaries.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9748 | `apps/web/src/editor/CircuitStudioApp.tsx:701-10448` |
| 2 | jsx | `ErrorBoundary` | 2146 | `apps/web/src/editor/CircuitStudioApp.tsx:8301-10446` |
| 3 | jsx | `div[data-hydration-state]` | 2109 | `apps/web/src/editor/CircuitStudioApp.tsx:8336-10444` |
| 4 | jsx | `div[data-board-surface]` | 885 | `apps/web/src/editor/CircuitStudioApp.tsx:8850-9734` |
| 5 | jsx | `Show` | 638 | `apps/web/src/editor/CircuitStudioApp.tsx:9740-10377` |
| 6 | jsx | `aside[aria-label]` | 636 | `apps/web/src/editor/CircuitStudioApp.tsx:9741-10376` |
| 7 | function | `anonymous` | 560 | `apps/web/src/editor/CircuitStudioApp.tsx:3666-4225` |
| 8 | jsx | `Show` | 317 | `apps/web/src/editor/CircuitStudioApp.tsx:9745-10061` |
| 9 | jsx | `MissionPreludeRail` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:9747-10059` |
| 10 | jsx | `DesignRailPanels` | 313 | `apps/web/src/editor/CircuitStudioApp.tsx:10063-10375` |

## Extraction order

1. Post-boss mission coach: keep its typed mission feature controllers separate from presentation surfaces.
2. Right design rail: complete the typed `DesignRailPanels` boundary; keep state and command callbacks in the editor owner.
3. Board overlays: keep recovery, mission result, guidance, and diagnostics in typed presentation components.
4. Canvas workspace shell: move the remaining board composition only after overlay ownership and document commands have stable boundaries.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

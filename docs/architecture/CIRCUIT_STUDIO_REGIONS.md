# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9984 | `apps/web/src/editor/CircuitStudioApp.tsx:708-10691` |
| 2 | jsx | `ErrorBoundary` | 2294 | `apps/web/src/editor/CircuitStudioApp.tsx:8396-10689` |
| 3 | jsx | `div[data-hydration-state]` | 2257 | `apps/web/src/editor/CircuitStudioApp.tsx:8431-10687` |
| 4 | jsx | `div[data-board-surface]` | 913 | `apps/web/src/editor/CircuitStudioApp.tsx:8973-9885` |
| 5 | jsx | `Show` | 714 | `apps/web/src/editor/CircuitStudioApp.tsx:9891-10604` |
| 6 | jsx | `aside[aria-label]` | 712 | `apps/web/src/editor/CircuitStudioApp.tsx:9892-10603` |
| 7 | function | `anonymous` | 571 | `apps/web/src/editor/CircuitStudioApp.tsx:3682-4252` |
| 8 | jsx | `Show` | 357 | `apps/web/src/editor/CircuitStudioApp.tsx:9909-10265` |
| 9 | jsx | `MissionPreludeRail` | 353 | `apps/web/src/editor/CircuitStudioApp.tsx:9911-10263` |
| 10 | function | `completeMissionFoundry` | 311 | `apps/web/src/editor/CircuitStudioApp.tsx:2948-3258` |

## Extraction order

1. Post-boss mission coach: keep its typed mission feature controllers separate from presentation surfaces.
2. Right design rail: separate the 720-line panel composition from editor state and reuse existing extracted panels.
3. Board overlays: keep recovery, mission result, guidance, and diagnostics in typed presentation components.
4. Canvas workspace shell: move the remaining board composition only after overlay ownership and document commands have stable boundaries.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

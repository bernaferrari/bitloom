# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 10028 | `apps/web/src/editor/CircuitStudioApp.tsx:702-10729` |
| 2 | jsx | `ErrorBoundary` | 2374 | `apps/web/src/editor/CircuitStudioApp.tsx:8354-10727` |
| 3 | jsx | `div[data-hydration-state]` | 2337 | `apps/web/src/editor/CircuitStudioApp.tsx:8389-10725` |
| 4 | jsx | `div[data-board-surface]` | 987 | `apps/web/src/editor/CircuitStudioApp.tsx:8929-9915` |
| 5 | jsx | `Show` | 722 | `apps/web/src/editor/CircuitStudioApp.tsx:9921-10642` |
| 6 | jsx | `aside[aria-label]` | 720 | `apps/web/src/editor/CircuitStudioApp.tsx:9922-10641` |
| 7 | function | `anonymous` | 571 | `apps/web/src/editor/CircuitStudioApp.tsx:3667-4237` |
| 8 | jsx | `Show` | 365 | `apps/web/src/editor/CircuitStudioApp.tsx:9939-10303` |
| 9 | jsx | `Show` | 348 | `apps/web/src/editor/CircuitStudioApp.tsx:9954-10301` |
| 10 | function | `completeMissionFoundry` | 311 | `apps/web/src/editor/CircuitStudioApp.tsx:2933-3243` |

## Extraction order

1. Post-boss mission coach: keep its typed mission feature controllers separate from presentation surfaces.
2. Right design rail: separate the 720-line panel composition from editor state and reuse existing extracted panels.
3. Board overlays: keep recovery, mission result, guidance, and diagnostics in typed presentation components.
4. Canvas workspace shell: move the remaining board composition only after overlay ownership and document commands have stable boundaries.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

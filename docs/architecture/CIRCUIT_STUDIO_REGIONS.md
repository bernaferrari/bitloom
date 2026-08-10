# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe commit `d3885516`; rerun the command after each extraction for current locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 15186 | `apps/web/src/editor/CircuitStudioApp.tsx:605-15790` |
| 2 | jsx | `ErrorBoundary` | 7176 | `apps/web/src/editor/CircuitStudioApp.tsx:8613-15788` |
| 3 | jsx | `div[data-tool]` | 7157 | `apps/web/src/editor/CircuitStudioApp.tsx:8631-15787` |
| 4 | jsx | `div[data-board-surface]` | 4934 | `apps/web/src/editor/CircuitStudioApp.tsx:9246-14179` |
| 5 | jsx | `Show` | 1541 | `apps/web/src/editor/CircuitStudioApp.tsx:14185-15725` |
| 6 | jsx | `aside[aria-label]` | 1539 | `apps/web/src/editor/CircuitStudioApp.tsx:14186-15724` |
| 7 | jsx | `Show` | 1517 | `apps/web/src/editor/CircuitStudioApp.tsx:11472-12988` |
| 8 | jsx | `div[data-postboss-coach]` | 1468 | `apps/web/src/editor/CircuitStudioApp.tsx:11520-12987` |
| 9 | jsx | `div[role]` | 1463 | `apps/web/src/editor/CircuitStudioApp.tsx:11524-12986` |
| 10 | jsx | `button[data-wire-bridge]` | 1416 | `apps/web/src/editor/CircuitStudioApp.tsx:11570-12985` |

## Extraction order

1. Post-boss mission coach: split its 1,400-line command handler into a typed mission feature controller, then extract the toast view.
2. Right design rail: separate the 1,539-line panel composition from editor state and reuse existing extracted panels.
3. Board overlays: extract stuck recovery and mission result presentation before introducing a canvas shell.
4. Canvas workspace shell: move the remaining board composition only after overlay ownership and document commands have stable boundaries.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

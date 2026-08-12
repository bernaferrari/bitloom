# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 9086 | `apps/web/src/editor/CircuitStudioApp.tsx:677-9762` |
| 2 | jsx | `ErrorBoundary` | 1755 | `apps/web/src/editor/CircuitStudioApp.tsx:8006-9760` |
| 3 | jsx | `div[data-hydration-state]` | 1718 | `apps/web/src/editor/CircuitStudioApp.tsx:8041-9758` |
| 4 | jsx | `div[data-board-surface]` | 806 | `apps/web/src/editor/CircuitStudioApp.tsx:8413-9218` |
| 5 | function | `anonymous` | 470 | `apps/web/src/editor/CircuitStudioApp.tsx:3610-4079` |
| 6 | jsx | `StudioRightRail` | 468 | `apps/web/src/editor/CircuitStudioApp.tsx:9224-9691` |
| 7 | jsx | `DesignRailPanels` | 266 | `apps/web/src/editor/CircuitStudioApp.tsx:9424-9689` |
| 8 | function | `onPointerDown` | 239 | `apps/web/src/editor/CircuitStudioApp.tsx:4654-4892` |
| 9 | function | `runSimSync` | 238 | `apps/web/src/editor/CircuitStudioApp.tsx:3140-3377` |
| 10 | jsx | `Show` | 197 | `apps/web/src/editor/CircuitStudioApp.tsx:9226-9422` |

## Extraction order

1. Right design rail: finish moving mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Board surface: extract the remaining canvas composition around a typed scene/pointer contract; keep renderer and document ownership in the editor owner.
3. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup.
4. Simulation lifecycle: move run orchestration and mission feedback behind an injected controller after the result-presentation boundary is characterized.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

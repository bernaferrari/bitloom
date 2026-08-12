# CircuitStudio region inventory

Generated with:

```sh
node scripts/editor-region-inventory.mjs
```

The script parses TSX with Babel and ranks named functions plus identifiable JSX regions by source range. Ranges below describe the current editor; rerun the command after each extraction for exact locations.

| Rank | Kind | Region | Lines | Source range |
| ---: | --- | --- | ---: | --- |
| 1 | function | `CircuitStudio` | 8925 | `apps/web/src/editor/CircuitStudioApp.tsx:669-9593` |
| 2 | jsx | `ErrorBoundary` | 1715 | `apps/web/src/editor/CircuitStudioApp.tsx:7877-9591` |
| 3 | jsx | `div[data-hydration-state]` | 1678 | `apps/web/src/editor/CircuitStudioApp.tsx:7912-9589` |
| 4 | jsx | `div[data-board-surface]` | 806 | `apps/web/src/editor/CircuitStudioApp.tsx:8284-9089` |
| 5 | function | `anonymous` | 441 | `apps/web/src/editor/CircuitStudioApp.tsx:3447-3887` |
| 6 | jsx | `StudioRightRail` | 428 | `apps/web/src/editor/CircuitStudioApp.tsx:9095-9522` |
| 7 | jsx | `DesignRailPanels` | 266 | `apps/web/src/editor/CircuitStudioApp.tsx:9255-9520` |
| 8 | function | `onPointerDown` | 239 | `apps/web/src/editor/CircuitStudioApp.tsx:4603-4841` |
| 9 | function | `runSimSync` | 224 | `apps/web/src/editor/CircuitStudioApp.tsx:3132-3355` |
| 10 | function | `completeMissionFoundry` | 173 | `apps/web/src/editor/CircuitStudioApp.tsx:2913-3085` |

## Extraction order

1. Right design rail: finish moving mission-model assembly and panel visibility policy behind typed factories; keep state and command callbacks in the editor owner.
2. Board surface: extract the remaining canvas composition around a typed scene/pointer contract; keep renderer and document ownership in the editor owner.
3. Event lifetime: move the remaining anonymous setup effect into a framework-free lifecycle coordinator with explicit cleanup; semantic placement/insertion/wiring actions and document hydration now live behind typed ports.
4. Simulation lifecycle: move run orchestration and mission feedback behind an injected controller after the result-presentation boundary is characterized.

The inventory intentionally reports source ranges rather than raw tag counts. Event-handler bodies are part of their JSX region because they determine whether a surface is genuinely extracted or merely moved behind a prop bag.

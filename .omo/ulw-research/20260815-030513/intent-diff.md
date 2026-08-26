# Intent vs Reality

| intent_id | expected truth | observed reality | diff | violated invariant | intent source | supporting observations | status | linked claims |
|---|---|---|---|---|---|---|---|---|
| I1 | CircuitStudioApp is a 5325-line composition root | MEASURED 5325 lines via wc -l | none | n/a | user query | O1 | true | |
| I2 | CircuitStudioView is ~1991 with @ts-nocheck and 352-key untyped ctx bag | View is 1991 lines; CircuitStudioViewCtx starts at L373 with (...args: never[]) => unknown keys | confirm key count in wave 1 | n/a | user query | O2 | unknown | |
| I3 | Existing unused host files exist but App still has the bodies | Host files exist (circuitCanvasHost, MissionRailHost, missionHostActions, studio*Owner). Architecture doc still lists 8439-line CircuitStudio — stale. | unused vs wired status unknown | honest extraction | user query | O3, O4 | unknown | |
| I4 | Task 191 must hit ≤4925 without moving the ctx literal | No task-191 file found in repo via glob *191* | need beads/plan search | line-count honesty | user query | O5 | unknown | |
| I5 | Honest under 3000 means delete duplicate bodies, not move JSX dumps / identifier lists | Not yet verified against current extract style | n/a | no line-count cheating | user query | | unknown | |
| I6 | Stack is React | README locked stack is SolidJS + TypeScript + Vite | user said React; product is Solid | terminology | README | O6 | violated | |

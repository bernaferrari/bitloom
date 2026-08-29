# Circuit Studio ownership map

Generated 2026-08-25 from AST inventory of the two studio files.
Rerun:

```sh
node scripts/editor-region-inventory.mjs apps/web/src/editor/CircuitStudioApp.tsx
node scripts/editor-region-inventory.mjs apps/web/src/editor/CircuitStudioView.tsx
```

Budgets from Plan 002: coordinator/view <= 2,000 lines; content implementation <= 1,000.

## File sizes

| File                                        |  Lines | Budget |   Over |
| ------------------------------------------- | -----: | -----: | -----: |
| `apps/web/src/editor/CircuitStudioApp.tsx`  |  4,150 |  2,000 |  2,150 |
| `apps/web/src/editor/CircuitStudioView.tsx` |  2,006 |  2,000 |      6 |
| `apps/web/src/lib/foundryCurriculum.ts`     | 39,501 |  1,000 | 38,501 |
| `apps/web/src/lib/quiz1Bank.ts`             | 32,614 |  1,000 | 31,614 |
| `apps/web/src/lib/quiz2Bank.ts`             | 12,585 |  1,000 | 11,585 |
| `apps/web/src/lib/foundryFloor.ts`          |  1,473 |  1,000 |    473 |

`CircuitStudioView.tsx` still starts with `// @ts-nocheck`.

## App owners still inside `CircuitStudio`

`CircuitStudio` is 3,733 lines (`CircuitStudioApp.tsx:418-4150`). Remaining coherent extractions, largest first:

| Owner                            | Lines | Range                           | Target module                                                           |
| -------------------------------- | ----: | ------------------------------- | ----------------------------------------------------------------------- |
| Pointer move/up + finish-wire    |   181 | 1738-1795, 2239-2308, 2475-2527 | `workspace/pointer*.ts` already exists; finish moving bodies out of App |
| `foldModule`                     |    55 | 3563-3617                       | `studioFoldModule.ts` already exists; delete leftover App wrapper       |
| `runSimSync`                     |    54 | 2041-2094                       | `simulation/run.ts` / `studioSimSync.ts`                                |
| `openMissionById`                |    52 | 3403-3454                       | `studioOpenMission.ts`                                                  |
| `syncMissionUi`                  |    41 | 3040-3080                       | `studioMissionUi.ts`                                                    |
| `CircuitStudioView` JSX assembly |   363 | 3786-4148                       | stay in View; App should only pass a typed port                         |

Existing owners that App already delegates to: `studio*Owner.ts`, `document/collabCommandPorts.ts`, `simulation/controller.ts`, `workspace/studioRuntimeBootstrap.ts`, `workspace/pointerDownController.ts`.

Characterization tests already sit next to those owners (`studioFoldModule.test.ts`, `studioOpenMission.test.ts`, `studioSimSync.test.ts`, `studioMissionUi.test.ts`).

## View children

`CircuitStudioView` function is 1,275 lines (`:732-2006`). Direct surfaces:

| Surface                   | Lines | Range     |
| ------------------------- | ----: | --------- |
| `StudioBoardSurface`      |   332 | 1429-1760 |
| `StudioRightRail`         |   186 | 1765-1950 |
| `StudioTopBar`            |   121 | 1304-1424 |
| `StudioBoardChrome`       |   104 | 1655-1758 |
| `StudioDesignRailSurface` |   103 | 1846-1948 |
| `StudioRecoverySurface`   |    82 | 1572-1653 |
| `StudioLeftRail`          |    80 | 1223-1302 |

View still imports collaboration mutation types and seed helpers. Those belong on the App/document port, not in the render tree.

## Content consumers

Curriculum and quiz banks are executable TypeScript megamodules. Stable IDs live in `foundryCurriculum.ts` (`READINESS`, missions, skills) and `quiz1Bank.ts` / `quiz2Bank.ts`. Learning instruments already live separately in `apps/web/src/lib/learningEvidence.ts` (12 held-out assessments).

Plan 002 conversion must keep those IDs and answer keys byte-compatible.

# Requirements traceability

Generated from `docs/IMPLEMENTATION_MANIFEST.yaml` by `scripts/generate-docs.mjs`; refreshed
2026-09-03. The manifest generator currently marks the M0 foundation rows as `done`, M0 rows
outside that set as `in_progress`, and later milestone rows as `todo`. These are manifest
planning statuses, not a claim that later work is absent from the repository.

The current experience work is additionally evidenced by automated browser coverage (without
human-validation claims):

| Area | Evidence |
| --- | --- |
| Play first-hour loop | `apps/web/e2e/play-first-light.spec.ts` |
| Studio ↔ Play project handoff | `apps/web/e2e/project-experience-handoff.spec.ts` |
| Classroom assignment, visible tests, submission, and failure scrolling | `apps/web/e2e/classroom-assignment.spec.ts` |

| Requirement | Title                                         | Epic  | Milestone | Package / surface                        | Status |
| ----------- | --------------------------------------------- | ----- | --------- | ---------------------------------------- | ------ |
| FR-001      | pnpm monorepo with apps and packages          | E-001 | M0        | repo-root                                | done   |
| FR-002      | TypeScript strict shared base config          | E-001 | M0        | tsconfig.base.json                       | done   |
| FR-003      | CI entry script validate typecheck test build | E-001 | M0        | package.json#ci                          | done   |
| FR-004      | Manifest validates against JSON Schema        | E-002 | M0        | scripts/validate-manifest.mjs            | done   |
| FR-005      | Traceability ADR and dependency graph docs    | E-002 | M0        | docs/*                                   | done   |
| FR-010      | Stable product IDs and branded types          | E-003 | M0        | @signal-foundry/core                     | done   |
| FR-011      | Schema version constants                      | E-003 | M0        | @signal-foundry/core                     | done   |
| FR-012      | Create empty project with default circuit     | E-004 | M0        | @signal-foundry/project-model            | done   |
| FR-013      | Validate project documents                    | E-004 | M0        | @signal-foundry/project-model            | done   |
| FR-014      | Canonical JSON serialize parse round-trip     | E-004 | M0        | @signal-foundry/project-model            | done   |
| FR-020      | SolidJS Vite web app boots                    | E-005 | M0        | @signal-foundry/web                      | done   |
| FR-021      | Project shell shows name and circuit list     | E-005 | M0        | @signal-foundry/web                      | done   |
| FR-022      | Empty loading error shell states              | E-005 | M0        | @signal-foundry/web + @signal-foundry/ui | done   |
| FR-023      | Electron loads shared web UI                  | E-006 | M0        | @signal-foundry/desktop                  | done   |
| FR-024      | Desktop exposes no raw fs to renderer         | E-006 | M0        | @signal-foundry/desktop preload          | done   |
| FR-030      | Yjs root and per-circuit subdocs              | E-010 | M1        | —                                        | todo   |
| FR-031      | Canvas2D retained scene graph                 | E-011 | M1        | —                                        | todo   |
| FR-032      | Place wire select tools                       | E-012 | M1        | —                                        | todo   |
| FR-033      | Palette for gates and wiring                  | E-013 | M1        | —                                        | todo   |
| FR-040      | Four-state event-driven simulator             | E-020 | M2        | —                                        | todo   |
| FR-041      | WASM simulator worker                         | E-021 | M2        | —                                        | todo   |
| FR-042      | Live probes and run controls                  | E-022 | M2        | —                                        | todo   |
| FR-050      | Multi-client Yjs sync and awareness           | E-030 | M3        | —                                        | todo   |
| FR-051      | Offline IndexedDB persistence                 | E-031 | M3        | —                                        | todo   |
| FR-060      | Per-user undo and named versions              | E-040 | M4        | —                                        | todo   |
| FR-061      | Deterministic Git folder export               | E-041 | M4        | —                                        | todo   |
| FR-070      | P0 component behavioral suite                 | E-050 | M5        | —                                        | todo   |
| FR-080      | Starlark and VHDL structural path             | E-060 | M6        | starlark-rust WASM                       | done   |
| FR-090      | Safe AI proposal workflow                     | E-070 | M7        | —                                        | todo   |
| FR-100      | Logisim compatibility program                 | E-080 | M8        | —                                        | todo   |
| FR-110      | Release quality gates                         | E-090 | M9        | —                                        | todo   |

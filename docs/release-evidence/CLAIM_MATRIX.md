# Release claim matrix

Last updated: 2026-09-03. No aggregate score is published. Each claim is
classified independently by implementation, runtime reachability, behavioral
validation, and human validation; the weakest critical outcome still governs
release decisions.

| Claim                                         | Status                                 | Evidence                                                                                                                                                                                                                        |
| --------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typed editor mutations go through one adapter | qualified                              | Plan 001 command ports; editor workflow coverage exercises typed placement/wiring actions in the browser                                                                                                                                                                                  |
| Play first-hour loop is reachable through visible browser actions | qualified | `apps/web/e2e/play-first-light.spec.ts` drives the authored Connect → Test structure → next action flow and records first-hour campaign beats; this is automated browser evidence, not human playtest evidence |
| One saved project moves between Studio and Play without conversion | qualified | `apps/web/e2e/project-experience-handoff.spec.ts` verifies the same project and component IDs across experience changes; this is automated browser evidence |
| Classroom assignment workflow is reachable and honest about failure | qualified | `apps/web/e2e/classroom-assignment.spec.ts` verifies starter creation, visible tests, repair/submission state, and wheel-scroll behavior after a failing test; this is automated browser evidence |
| Useful Logisim-compatible subset              | qualified / reference blocked          | 46 classified matrix IDs, native semantic round-trip coverage, application-level supported/unsupported workflows, and five SHA-pinned MIT real projects; official reference JAR is pinned but headless CLI execution is blocked |
| As capable as Logisim                         | rejected                               | Not a full-parity claim                                                                                                                                                                                                         |
| As easy as Figma                              | rejected                               | Protocol exists; no external sessions                                                                                                                                                                                           |
| Factorio-like redesign pressure               | qualified loop / rejected retention    | The automated Play first-hour browser flow proves Demand shortfall → causal explanation → board expansion → ownership choice; no human retention or engagement study exists                                                        |
| MIT 6.1910-aligned readiness                  | qualified software / rejected efficacy | Instruments exist; no learner study                                                                                                                                                                                             |
| MIT credit or endorsement                     | rejected                               | Forbidden wording                                                                                                                                                                                                               |

No store copy may imply MIT endorsement or full Logisim/Figma/Factorio parity.

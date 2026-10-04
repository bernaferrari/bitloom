# Counter teaching copy and remaining Play continuation defect

Update: the continuation defect described below is now resolved by the saved counter-to-display transition. See [Play counter → live display](play-counter-display.md) for current behavior and verification. The following diagnosis records the prior defect.

The four-bit counter now describes its actual 0–15 cycle, return to zero, and holding on falling edges. English source capsule content and English/Portuguese mission copy agree. The completion takeaway explains the counter the player just built instead of introducing Gray code. The shared-clock description refers to lower bits before the edge, avoiding the implication that each register clocks the next register.

Verification on the current worktree:

- Eight existing tests across counter assembly, clear, scaffold, and completion planning passed.
- Web build and full lint/typecheck passed.
- Desktop Play ownership visual browser flow passed, including flat and folded counter cycles, automatic mission completion, and reload.
- Inspected the resulting `counter-reusable-chip.png`: the updated desire and wrap/hold takeaway appear in the completion card without clipping.

## Unresolved: the next action returns to certification

The same browser screenshot still shows **Next: First light**. This defect is not fixed by the copy changes.

The code explains the mismatch:

1. `firstHourCampaignOwner.ts` records Play beat completion and ownership in the project-specific first-hour store. Those events are not certification completions.
2. `playDirectionProject.ts` records the selected direction and its circuit in project metadata and starts `sf.counter4` for visual ownership.
3. `missionFoundryCompletion.ts` passes the separate certification campaign into `planMissionCompletion`. Its input has no Play direction or destination circuit context.
4. `nextMissionAfterClear` chooses the first unfinished certification capsule when certification is incomplete. `nextLabPathStep` also refuses lab progression before certification. Completing the counter does not satisfy those missing introductory capsules.
5. `playCompletion.ts` overrides this only for `sf.blink` before ownership. The counter card therefore retains the certification successor.
6. `goStudioNextMission` independently repeats the certification selection and normally calls `openMissionById` with `forceSeed: true`. Changing only the card label would leave the wrong navigation behavior.

The browser ownership fixture accelerates the first-hour beats by writing their store. It reproduces the visible mismatch, but does not independently prove every organically played campaign state. The separate stores and missing direction context are confirmed in production code; verification of an organic first-hour-to-next-machine transition remains required.

The continuation needs a shared Play progression decision for the displayed action and its handler, plus a saved machine transition that preserves the existing counter and its referenced chip documents. The next visual task should use that counter to drive a visible machine, with live clock behavior and a measurable workload. Selecting an arbitrary unlocked lesson or marking unplayed certification lessons complete would not meet that requirement. Track this work in `sf-nj8.16`.

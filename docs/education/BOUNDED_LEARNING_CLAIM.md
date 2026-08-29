# Bounded learning claim

Status: instruments exist; educator review and learner studies have not run.
Do not claim MIT credit, endorsement, or full-course equivalence.

Product wording remains **MIT 6.1910-aligned**.

## Claim spine

| Objective             | Lesson activity             | Independent measure                                            | Misconception    | Rubric                                    |
| --------------------- | --------------------------- | -------------------------------------------------------------- | ---------------- | ----------------------------------------- |
| Invert a signal       | `sf.blink` living inverter  | `logic-inverter-v1` + `pre.near.inverter` / `pre.far.inverter` | wires-invert     | Y is the complement; a wire cannot invert |
| Conjunction           | `sf.and` predict-then-build | `logic-and-v1` + `post.near.and` / `post.far.and`              | or-for-and       | Y=1 only when both inputs are 1           |
| Edge-triggered memory | `sf.reg-hold`               | `state-register-v1` + `delayed.near.seq` / `delayed.far.seq`   | combo-has-memory | Q holds until a rising edge               |

Forms: `pre-v1`, `post-v1`, `delayed-v1` in `apps/web/src/lib/learningInstruments.ts`.
Grading of construction uses `gradeHeldOutCircuit` (topology + behavior, not labels).

## Contamination

Automated check: `learningInstruments.test.ts` asserts instrument prompts are not verbatim subsets of practice-bank prompts.

## Review and study (not done)

- Educator review of scope, difficulty, and training contamination: pending
- Pilot 8–12 external learners: not run
- Main study N>=30: not run
- Release decision uses the weakest critical outcome; do not average away a miss

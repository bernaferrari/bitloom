# Learning Evidence Contract

Signal Foundry's core curriculum now has twelve versioned held-out assessment
definitions in `apps/web/src/lib/learningEvidence.ts`. Each assessment stores
an objective and executable input/output vectors separate from the practice
table order. `gradeHeldOutCircuit` delegates to the same typed mission checker
used by the workspace, so it evaluates circuit topology and observed behavior;
labels, coaching copy, and button presence are not inputs to the grader.

This is an engineering evidence layer, not a claim of educational efficacy.
Milestone 18 still requires first-time learner and practicing-engineer studies,
anonymized observations, and a published analysis before the product can claim
measured learning or superiority over existing tools.

The contract is covered by `learningEvidence.test.ts`, including a mutation
where correct labels and explanatory text are present but no inverter exists.

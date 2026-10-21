# Equivalent-task circuit editor study

Status: ready to run; **zero participants, zero observed outcomes**. This protocol supplements [the external validation kit](external-validation-kit.md) and [editor protocol](editor-factory-study-protocol.md). It does not authorize recruitment or recording. Automated regression results must not be entered as participant results.

## Question

Can a new user wire, understand, and repair a circuit in Forge with less help, while retaining the freedom to explore? Compare equivalent tasks in Forge and Turing Complete. Compare Forge’s 2D and 3D presentations separately before attributing a benefit to depth.

## Setup

Use a fixed build of each product, the same desktop, input device, viewport, and language. Record build/version, previous circuit experience, previous experience with each product, and tool order. Use anonymous participant IDs; do not record account identifiers or circuit contents without consent. Start both tools with a fresh circuit, equivalent unlocked components, and no completed task. Do not compare Forge’s full GPU against the other product’s first tutorial.

Pilot with 5 novices and 5 experienced circuit users who did not build Forge. Alternate product order and task variants. For Forge, alternate 2D-first and 3D-first. Repeat the revised design with fresh participants; a pilot exposes friction and does not establish population-wide superiority. Use the consent, withdrawal, retention, accessibility, and analysis procedures in the external kit.

## Task script

Read the prompt, then remain silent. Allow product help, Undo, and alternate valid solutions. At a request for help, ask “What are you trying to do?” before giving a hint. Record every intervention and its level: restated goal, pointed to control, explained circuit, or performed action. Stop each task after 5 minutes or at the participant’s request. A timeout is a censored result, never an ordinary completion time.

| Task | Identical goal and starting materials | Success and understanding check |
| --- | --- | --- |
| Wire a light | One input switch and one output light; no wire | Switch changes light in both states. Ask what the wire’s `0` means; accept any accurate description of the low logic value. |
| Build a half adder | Two switches, XOR, AND, two lights; loose components | All four input combinations give correct sum/carry. Ask the participant to predict `1 + 1` before changing inputs and explain the two outputs. |
| Repair a machine | A working half adder with the sum light connected to AND; do not identify the fault | Correct all four combinations by tracing the actual signals. Record incorrect edits and recovery. Ask why both outputs were identical. |
| Explore and return | An equivalent half-adder subcircuit driven by two parent inputs | Open it, explain one intermediate value, return, and show that parent input/output state was retained. If a tool cannot preserve live context, record the limitation instead of constructing an easier task. |

For variants, exchange input labels and physical layout while preserving truth tables and the same repair fault. Do not teach the fault through a conspicuous label, special colour, or preselection in either tool.

## Measures

For each task record start/end, success without intervention, assistance, wrong connections, unintended input changes, Undo/Redo, time to recover from first mistake, abandonment, and the participant’s explanation verbatim. Rate each explanation after the session: incorrect, partially correct, or correct, with the same rubric for both tools. Ask task ease on a 1–7 scale and what they expected when an action failed. Keep voluntary exploration separate from required task time. Use SUS only after the complete comparable task set.

At the end of Forge, offer the first-pixel lesson and the three-stage GPU as an optional exploration. Observe whether the participant discovers how to enter Compute colour, predicts a shader change, returns to Display, and wants to continue. This is a Forge learning observation, not a matched competitor score.

## Decision rules

Release blockers: lost work, an inaccessible required action, a misleading signal explanation, or a novice repeatedly requiring the facilitator to point out the next essential action. Investigate each failure before averaging scores. Report individual paths, medians, ranges, task/order effects, and all assistance; separate novice and experienced users. Publish no “better than Turing Complete” conclusion from screenshots, automated tests, or this protocol alone.

Initial targets remain hypotheses: at least 90% task success, zero lost work, median completion time within 1.25× the faster comparator, and novice SUS at least 80. Meeting these pilot targets is permission to run the larger study, not proof that everyone will love the product.

## Session sheet

```csv
participant_id,experience,product,build,dimension,tool_order,task,variant,start,end,success,hints,wrong_connections,unintended_inputs,undo,redo,recovery_seconds,abandoned,ease_1_7,explanation_rating,notes
```

Keep the empty sheet empty until a real consenting participant completes a session. Adapt task-level values to the existing external-study schema for validation and analysis; preserve raw observations separately and identify exclusions explicitly.

# External validation kit (preregistered, not results)

Status: preparation complete; no participant sessions, educator reviews, or
learning outcomes have been collected. This kit must not be presented as
usability, engagement, educational-efficacy, or endorsement evidence until an
ethics-approved human study is run and the anonymized artifact is reviewed.

## Reproducible artifacts

- Protocol and task scripts: this document.
- Versioned anonymized schema: `test-vectors/external-study.schema.json`.
- Empty, no-participant template: `test-vectors/external-study.empty.json`.
- Local event export: `apps/web/src/lib/studyTelemetry.ts`; it records only
  consented task mechanics and supports participant export and deletion.
- Validation: `pnpm check:external-study` (or pass an artifact path).
- Deterministic analysis: `pnpm analyze:external-study` (or pass an artifact
  path; JSON is emitted on stdout).

The schema intentionally excludes names, emails, free text, circuit contents,
IP addresses, device identifiers, exact locations, and raw screen recordings.
Generate a random participant token offline, keep the re-identification key
outside this repository, and destroy it after the retention period.

## Deterministic collection and export

The facilitator enables study consent only after the participant signs the
consent form. At the end of each session the participant uses Settings →
Download study data (`data-study-export`), saves the versioned local JSON, and
then may use the in-session delete control. The recorder maps
`task_started`/`task_completed`/`task_abandoned`, retries, hints, errors, and
undos to the corresponding `tasks` rows. A facilitator fills the bounded SUS,
transfer, educator, and adverse-event rows from paper or the locked form; no
free-form notes enter the analysis artifact. The analyst assigns random
`participantId`/`sessionId` tokens, validates the assembled artifact, and keeps
the original local export outside the repository. Re-running validation and
analysis on the same artifact produces byte-stable JSON apart from the command
line source path.

## Ethics and participant protection

Before recruitment, the study lead must obtain the applicable institutional or
independent ethics determination, preregister this protocol and analysis
version, and document compensation and data retention. Recruit adults able to
consent; do not recruit students under direct grading authority without an
independent consent path. Participation is voluntary, may stop at any time,
and has no effect on grades, employment, access, or compensation already owed.

Consent is written in plain language and names: purpose, procedures, expected
duration, foreseeable discomfort (frustration or eye/hand fatigue), local-only
data collection, export/delete rights, contacts for the study lead, and the
withdrawal deadline. Ask for affirmative consent before opening the product.
If consent is declined, telemetry remains off. If consent is revoked, stop the
session and delete the local event store; remove the participant's artifact
from analysis unless they explicitly request retention of already anonymized
data. Never collect a reason as free text.

Pause immediately for distress, fatigue, privacy concerns, or technical safety
concerns. Record only the schema's severity/action/resolved fields. A serious
event stops the session, receives appropriate referral, and is reported to the
study lead/ethics contact. Do not diagnose, provide medical advice, or ask for
health details. Store raw artifacts encrypted with access limited to the named
analyst; publish only aggregate results with small-cell suppression (no cell
under five in public tables).

## Preregistered studies

### 1. Editor novice/expert baseline and fresh rerun

Recruit 10 baseline participants (5 novices, 5 experienced digital-logic
editors) who did not build Signal Foundry, then 10 fresh participants after the
five highest-friction fixes are locked. The rerun is a new sample, not a claim
of improvement from reusing people. Counterbalance tool order with `ab`/`ba`:
Signal Foundry and a legally available Logisim comparator. Figma is optional
only for the shared manipulation task and must not be described as an endorsed
comparator.

Use the same machine class and viewport, a written think-aloud policy, and no
coaching beyond the scripted hint allowance. Start timing when the task card is
revealed; stop at the objective success checkpoint or abandonment. A task is
catastrophic when it destroys or overwrites the assigned circuit, exports a
semantically wrong artifact as if valid, exposes another participant's data,
or requires facilitator recovery. Count it even if the task later succeeds.

Task cards and objective success checks:

1. `editor.invert`: place input, NOT, output; connect; observe 0/1 inversion.
2. `editor.reroute`: move a gate and reconnect without a dangling wire.
3. `editor.align`: multi-select three parts and align their centers.
4. `editor.duplicate`: duplicate a subgraph and preserve its two outputs.
5. `editor.subcircuit`: create/open a reusable subcircuit and return to top level.
6. `editor.bus`: create an 8-bit source, splitter, and two observed lanes.
7. `editor.waveform`: run a clocked register and inspect a changing trace.
8. `editor.contention`: create two drivers, identify the visible X/contention,
   then repair it.
9. `editor.import`: import a supported `.circ`, inspect its report, and reopen
   the exported `.circ`; unsupported data must be refused visibly.
10. `editor.hdl`: export HDL and identify the generated module name.

Record task success, duration, retries, hints, undo count, errors,
catastrophicError, abandonment, and condition. After tasks, administer the
standard 10-item SUS exactly as written, then ask optional redesign/continuation
questions. Do not coach or imply a desired answer.

### 2. Voluntary factory redesign/continuation

After consent, participants complete a required inverter: build, verify, seal,
and stamp one working region. Only then offer an explicitly optional redesign
choice (parallel capacity or deeper reuse) and an explicit “stop study” control.
Measure continuation minutes from the offer to stop, whether a redesign was
attempted, and objective throughput from simulation events. No scarcity timer,
streak, leaderboard, loss framing, social pressure, or hidden auto-advance is
allowed. Report continuation and redesign as voluntary behavior, never as
retention or addiction evidence by themselves.

### 3. Qualified educator review

Recruit at least three independent educators with documented digital-logic or
computer-engineering teaching experience; verify qualification without storing
their employer or identity in the artifact. Give each the locked rubric and a
standardized demo recording or local build. Blind reviewers to product claims
and other ratings. Rate clarity, conceptual alignment, misconception repair,
assessment validity, accessibility risks, and suitability (1–5), plus a
structured concern flag. Reviews are expert judgment, not learner efficacy.

Use this locked anchor for every dimension: 1 = materially unclear or unsafe
for the intended learner; 3 = usable with a localized caveat; 5 = clear,
conceptually sound, and ready for the stated learner/context. Record only the
bounded concern flags `none`, `conceptual`, `accessibility`, `assessment`, or
`safety`; do not attach comments or identities to the analysis artifact.

### 4. Learning pilot

Run a small feasibility pilot (target 12–20 consenting adult learners) to test
recruitment, comprehension, timing, missingness, and adverse-event procedures.
Use the versioned `pre-v1`, `post-v1`, and `delayed-v1` instruments from
`learningInstruments.ts`, with near and far items held out from practice. Give
the pre instrument before instruction, post immediately after the locked
learning route, and delayed one week later without re-teaching. Pilot results
are feasibility/variance estimates only and cannot support efficacy claims.

### 5. Powered main study

Before unblinding pilot outcomes, lock a two-arm target of 128 learners (64 per
arm), with alpha .05, two-sided primary comparison, and 80% power for a
standardized between-arm effect of d=.50; the statistician must confirm or
amend this in the preregistration before recruitment. Randomize by a
predeclared block scheme, stratified by novice/expert status. Primary endpoint
is delayed far-transfer score; secondary endpoints are delayed near transfer,
post scores, retention, task success, and attrition. Analyze intention-to-treat,
report missingness and attrition, and include a sensitivity analysis for
complete cases. No MIT, Figma, Logisim, or Factorio endorsement is inferred.

## Analysis contract

`analyze-external-study.mjs` computes, without random sampling: task success
and catastrophic-error proportions with Wilson 95% confidence intervals;
completed-task mean timing and 95% normal confidence interval; SUS (only
complete 10-item forms) and confidence interval; voluntary continuation rate
and minutes; optional redesign rate; pre/post/delayed transfer means by phase
and near/far kind with confidence intervals; participant attrition and reasons;
adverse-event totals/serious/unresolved counts; and educator rating summaries.
The output is descriptive and carries an explicit no-data note for the empty
template. The statistician must add the preregistered mixed-effects or
between-arm model separately; this script must not be changed after unblinding
without recording a new analysis version.

## Data dictionary

`participantId` and `sessionId` are random tokens; `cohort`, consent and
withdrawal status support attrition stratification. A `task` row is one scripted
task and stores only objective outcome/mechanics. `sus` stores one standard
SUS response (1–5). `transfer` stores a scored versioned instrument item (0–1)
and confidence (1–5). `educatorReviews` stores rubric version and bounded
ratings. `adverseEvents` stores bounded severity/action/resolution only. These
fields are sufficient for the analysis contract and intentionally insufficient
to identify a person or reconstruct a circuit.

## Publication and stop rules

Do not publish a product comparison if counterbalancing failed, consent or
withdrawal logs are incomplete, the protocol changed without a version bump, or
the primary endpoint has fewer than the preregistered observations. Publish
participant flow, exclusions, attrition, missingness, adverse events, estimates,
confidence intervals, and the exact schema/analysis version. Use the weakest
critical result for claims; if evidence is absent or inconclusive, say so.

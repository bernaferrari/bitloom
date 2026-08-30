# Plan 005: Prove MIT-aligned learning outcomes and decide release claims

> **Executor instructions**: This is an evidence plan, not a content-production
> plan. Do not tune the post-test to shipped prompts, discard weak participants,
> or turn internal automated tests into educational efficacy claims.

## Status

- **Evidence state**: instruments and grading are implemented and automated; runtime delivery is partial; no behavioral learning outcome is validated; educator review, pilot, and main study are not run.
- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Depends on**: Plans 003 and 004
- **Category**: education, direction, release
- **Planned at**: commit `16f42a19`, 2026-08-21

## Why this matters

Signal Foundry contains an unusually broad digital-systems curriculum, but the
repository itself correctly says this is engineering evidence, not educational
efficacy. Being “as smart as an MIT circuits class” requires demonstrated
conceptual transfer, misconception repair, retained learning and appropriate
scope, not a large question bank or MIT-flavored vocabulary.

## Current state

- `docs/education/LEARNING_EVIDENCE.md:1-12` explicitly withholds efficacy
  claims pending an approved protocol, anonymized observations and analysis.
- `apps/web/docs/STEAM_MIT_QUALITY_BAR.md:88-96` records that in-repo teaching
  loops pass while stranger/Deck and market evidence do not.
- `foundryCurriculum.ts` has 39,501 lines and the quiz banks have 45,199; freeze
  breadth and validate a narrow learning spine.
- Preserve the product wording “MIT 6.1910-aligned” and “not MIT credit or
  endorsement” unless formal authorization changes.

## Scope

**In scope**:

- Gate-1 Boolean, combinational, sequential, width/hierarchy and debugging spine
- Independent pre/post/delayed transfer instruments
- Misconception taxonomy, event protocol and learner study
- Release claim rubric and evidence report

**Out of scope**:

- Claiming equivalence to a full MIT term
- New advanced topic banks
- Grading participants on questions seen during training
- Steam rating claims or marketing asset production

## Steps

### Step 1: Define the bounded learning claim

Map each selected objective to an observable construction/debugging task, one
near-transfer item and one far-transfer item. Have a qualified digital-systems
educator review scope, correctness, difficulty and contamination from training.

**Verify**: every claim has an objective, lesson activity, independent measure,
misconception code and scoring rubric; review comments are resolved or recorded.

### Step 2: Lock independent instruments

Create versioned pre-test, immediate post-test and 7-14 day delayed test forms.
Use unseen circuits and require explanations where guessing is easy. Keep answer
keys outside client-delivered training data until submission where feasible.

**Verify**: automated schema/scoring tests pass; a contamination audit finds no
verbatim overlap with instruction/practice prompts.

### Step 3: Run a pilot and repair the experience

Run 8-12 external learners to test timing, ambiguity, accessibility and event
capture. Fix instruction or instrumentation defects, then freeze the main-study
protocol and analysis plan before collecting outcome data.

**Verify**: pilot report lists every change between pilot and main protocol.

### Step 4: Run the main study

Recruit at least 30 target learners, with a comparator condition if ethically
and operationally feasible. Report completion, pre/post change, delayed
retention, near/far transfer, misconception transitions, confidence intervals,
attrition and adverse usability events. Preserve anonymized raw rows.

**Verify**: analysis is reproducible from committed de-identified data or a
documented protected dataset plus public schema/script.

### Step 5: Make a claim-by-claim release decision

Combine Plan 003 parity, Plan 004 usability/engagement and learning results.
Publish a matrix of claims: supported, qualified or rejected. Use the weakest
critical outcome as the release score; do not average away a failed dimension.

**Verify**: README, store copy and in-app claims match the evidence matrix and
retain the non-endorsement language.

## Done criteria

- [ ] Educator-reviewed bounded objectives and independent instruments exist. Instruments exist; educator review has not run.
- [ ] Pilot and >=30-participant main-study evidence is filed.
- [ ] Immediate transfer and delayed retention are reported with uncertainty.
- [x] Claims are narrowed wherever evidence misses the preregistered target (`CLAIM_MATRIX.md`).
- [x] No language implies MIT endorsement, credit or full-course equivalence.

## STOP conditions

- Instruments substantially overlap shipped practice content.
- Consent/privacy review is incomplete.
- Attrition or missing data makes the planned analysis invalid.
- A marketing deadline is used to change thresholds after results are known.

## Maintenance notes

Re-run the bounded outcome study after major curriculum or grading changes.
Automated tests protect delivery and scoring; they never substitute for learner
outcomes.

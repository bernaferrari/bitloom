# Transfer and classroom study

Open `index.html` from the extracted Field folder. The recorder works offline. Its companion scorer requires Node 24. The standalone recorder contains no editors, participant data or results. Use the portable Bitloom app from the full kit or install it separately. Prepare the comparison editor, lessons and teacher workflows before recruitment.

## Before recruitment

Use this as a rehearsal protocol. A project contributor wrote the three-input counting exercise. An independent instructor still needs to supply or validate unfamiliar tasks and matched forms, pilot the rubric and check the two tools with their own files. No sessions have been conducted by this kit. Human research oversight, permissions, sample size, acceptable accommodations, stopping rules, retention period and analysis plan belong to the study team.

Choose **one track per person**. Randomly assign opaque numbers from consecutive blocks of four within each track and experience group. Never reassign a withdrawn number. Each block balances starting tool and starting form independently. Use the same device, language, viewport and instructions. Record comparative workflow versions in the study plan. Test accessibility locally before enrolling participants.

Explain the timings, manual observations, optional explanation, who will see the files, deletion date and how to withdraw later. Obtain permission first. Use synthetic materials only. Keep the number-to-contact list for follow-up separately under restricted access. Withdrawing clears the page. Delete any previously downloaded record and related ratings on request. Keep an anonymous count by track only if permitted. A blank count means unknown. Close the private browser window and clear the study downloads after secure transfer. There are no automatic uploads, analytics or browser storage writes by this recorder.

## Run a session

A facilitator operates the recorder. Keep the timer tab open and the computer awake. Let participants take breaks between trials. The clock starts when the facilitator reveals a task. Allow ten minutes. Finish only after the participant demonstrates their answer. Stop early on request. Count wrong turns (a mistaken action the participant has to reverse or abandon) and interventions (each facilitator instruction or hint after timing starts). Built-in help is allowed. Use the same policy in both conditions. Mark an interrupted or unverifiable demonstration **Could not verify**. Do not silently omit failed attempts.

- **Editor productivity.** Use Bitloom and Logisim Evolution 4.1.0. Allow three minutes of practice in each editor on the separate NOT exercise. Start each trial from a blank file. Form A counts parcels, B counts votes. Require one reusable two-input counter instantiated twice, functioning outputs and all eight correct rows. Observe the running circuit and inspect both instances before accepting a pass. After timing, record the optional explanation verbatim without names or tool references.
- **Puzzle learning.** Use fresh novices. Assign one ten-minute lesson, either the Bitloom half-adder puzzle or a separately prepared, authorized comparison lesson with the same prerequisites, goals and help policy. Each student gets one condition. Do not demonstrate the transfer problem. Close the editor. The student must draw two uses of a two-input counter on paper, combine the signals and give all eight rows. Score technical correctness separately from the optional verbal explanation. Withhold feedback and the answer key until the second visit. At seven days enter the same assigned number, select follow-up and enter actual elapsed days. Use no refresher. The recorder supplies the other form. Count missing visits, other days and unmatched follow-ups separately. Do not treat practice in a second editor as an independent learning comparison.
- **Teacher workflow.** Compare Bitloom with one preregistered local course workflow. Use a private test classroom with simulated learners only. Give three minutes of practice per workflow on a separate NOT assignment. Stage independent copies for each task so a failed earlier step cannot block another. The four tasks remain in the same operational order. Rotate the workflow and assignment forms, using a fresh workspace each time. Measure each task separately in minutes. Use a preview in the test workspace. Never send invitations or grades to actual students.

## Private answer key and rubric

For the beginner task, in input order 000 through 111 the expected High/Low pairs are `00 01 01 10 01 10 10 11`. Two half-adders suffice. The first sums two inputs, the next sums that low bit and the third input. Either carry sets High. Both cannot be high together. An alternative valid implementation using two copies is acceptable. Grade the explanation independently. Score **0** for incorrect reasoning, **1** for a correct observation without a mechanism, **2** for a causal account with a concrete row or signal as evidence. Leave an absent or unscored explanation blank.

For each teacher form, prepare two synthetic submissions, one working backup and one deliberately broken submission. No identifying information goes into this recorder.

| Form | Assignment | Expected light for 00, 01, 10, 11 | Faulty circuit | First divergence |
| --- | --- | --- | --- | --- |
| A | Signal | 0, 1, 1, 0 | OR | 11 gives 1 instead of 0 |
| B | Match | 1, 0, 0, 1 | AND | 00 gives 0 instead of 1 |

Use code P01 for the correct solution (4/4), P02 for the fault (3/4). Publish passes when a student preview of the private exercise matches all rows. Recovery passes when the supplied saved working board is restored and demonstrates both light states. Diagnosis requires the failing row, observed and expected value, and causal gate error. Export requires reopening the results independently and matching both codes and scores. If the workflow cannot award partial credit, predefine a common equivalent based on test rows. Do not infer scores from a file that cannot be reopened.

## Private scoring

Keep only original `field-*.json` recordings in a private responses directory. Never copy participant files into the distribution. From the extracted Field folder run

```sh
node review.mjs blind /private/responses /private/new-review
```

Use a new review directory. Keep `private-key.json` private. Inspect the randomized packets for accidental identifying details before disclosure. Give each reviewer only their own packet, the neutral counting prompt and rubric. Replace each `score: null` value with 0, 1 or 2 independently, keeping the code and text unchanged. Leave missing ratings null. Replace permitted null totals in `withdrawals.json` with aggregate counts. Then run

```sh
node review.mjs report /private/responses /private/new-review
```

The private `summary.json` reports paired dual-pass median times, failures, interventions and unresolved cases for each editor task and each teacher task. Positive time saved favors Bitloom. Timing excludes nonpassing pairs. Completion uses every attempt. Blind score disagreements and missing explanations have separate counts. Retention uses verified returns on day seven among initial passes. Report attrition, the raw denominators, protocol deviations and uncertainty before drawing conclusions. Predefine independent adjudication and uncertainty estimates before collecting data. Avoid reporting identifiable subgroups. There is no combined ranking.

## Standalone rehearsal from the repository

Choose a new folder. No Java installation or external JAR is needed for these three tracks.

```sh
pnpm --dir apps/forge exec node scripts/pilot/field/package.mjs /absolute/path/to/new-field-kit
pnpm --dir apps/forge exec vitest run --maxWorkers=1 scripts/pilot/field/protocol.test.ts
pnpm --dir apps/forge exec tsx scripts/pilot/field/smoke.ts /absolute/path/to/new-field-kit
```

The smoke check uses a temporary directory and synthetic observations. No records are installed in the kit.

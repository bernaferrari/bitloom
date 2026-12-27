# Processor lab

This is an offline pilot for comparing the same circuit tasks in two editors. There are no participant results in this kit. Extract the entire folder and open the top-level `index.html`.

For beginner transfer, puzzle learning and timed teacher workflows, use the separate [field guide](field/README.md) and `field/index.html` in the extracted kit. Keep the protocols and their response folders separate.

## Before a session

- Use one computer, viewport, input device and language. Install Logisim Evolution 4.1.0 separately. Bitloom is the included HTML file. Give both editors equal practice on a separate circuit, including open, step, reset, undo and saving a new copy.
- Explain the data collected, who can see it, the deletion date and how to withdraw. Obtain informed consent. Use only assigned numbers and study projects. Keep names, identifying details and personal circuits out of the files. Allow breaks and withdrawal. The timer makes no uploads. The downloaded JSON includes full circuit files and free text.
- Choose one track per person. Use separate private response folders and fresh participants for each track. Randomly assign numbers within consecutive blocks of four within a track. Each block balances first editor and first variant. Over 24 numbers the six possible task orders each occur four times. This is an assignment scheme, not a sample size calculation.
- Give all participants the same introduction. Record interruptions or assistance separately. No solution hints. Allow built-in help, alternate valid solutions and Undo. If asked for help, start by asking what they are trying to do.

## During a session

The participant enters the assigned number on the track page. Have the facilitator prepare each file out of view so neither editor gives the participant clues before timing. Use Open file on the Bitloom home page and File → Open in Logisim. Dismiss any legacy format warning. Pause and reset to cycle zero in both editors before starting each timer. Bitloom may initially seek to a diagnostic event. Its built-in trace remains available after reset.

Reveal the prepared editor when the participant starts the timer. Save a fresh circuit before selecting Finish task. Use Download file in Bitloom or Save As in Logisim. Understanding tasks use three numbers instead of a file. Allow up to ten minutes per task. Attachments, help ratings, ease, enjoyment and optional explanations follow the timer. Close without downloading to abandon the session. Only transfer the downloaded file after confirming permission. Store files securely and clear the test browser and downloads between sessions.

## Scoring

Keep original filenames such as `participant-7.json`. Review files privately in a disposable environment. The scorer needs Node 24, JDK 25 and the pinned Logisim Evolution 4.1.0 JAR. It checks the JAR digest before scoring. Run from the extracted kit with JAVA pointing to the Java executable if it is not on PATH.

```sh
export LOGISIM_JAR=/absolute/path/to/logisim-evolution.jar
node Review/score.mjs score /absolute/path/to/pipeline-responses
node Review/score.mjs score /absolute/path/to/shared-responses --duo
```

The scorer writes `scored.json` and `summary.json` into the selected folder. Keep these private. It rejects incomplete, misordered or mixed-protocol submissions. Version 1 pipeline data can be scored separately. A response that cannot be simulated needs manual review. It is excluded from paired success and timing. Early stops and timeouts are failures. Report these separately.

Primary outcome is paired success for each task. Review all circuits and explanations against the rubric below before interpreting the automatic checks. Keep adjudicated outcomes separate. Timing uses only pairs that passed in both editors. Positive seconds saved means Bitloom was faster. Positive paired rating differences favor Bitloom. Ratings include stopped tasks. Check the first-editor groups, prior use, experience, unassisted success and missing data. Avoid publishing identifiable subgroups. Report raw counts and uncertainty before drawing conclusions.

## Manual review rubric

| Task       | Six-stage pipeline                                                              | Shared memory                                                                              |
| ---------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Build      | Check the register width, assigned data source, rising edge and Delayed output. | Verify LastWord updates on the assigned acknowledgement and holds through other transfers. |
| Understand | Ask how the loop changes its accumulator and when it exits.                     | Ask which values the cores read and why the final write can lose an increment.             |
| Debug      | Check six stages, unchanged ROM and recovery on another taken branch.           | Check unchanged ROMs, both private caches and the repair on another address.               |

Grade explanations separately. Use 0 for an incorrect explanation, 1 for a correct observation, 2 for a causal explanation with supporting signal evidence. Leave unanswered items missing. Have two reviewers score independently with editor identity hidden where possible. Resolve disagreements before unblinding.

The automatic checks sample five existing signals over 96 edges on the pipeline or eight over 160 edges on shared memory, plus reset and the requested new output on build tasks. Finite trace agreement cannot establish that the specified design was used. Compare the workflows as presented, including built-in guidance and the different layouts. These projects originated in Bitloom. Repeat with independently authored circuits and fresh participants before making broader claims.

## Rebuild from the repository

With LOGISIM_JAR set, run the following from the repository root. The destination must be new.

```sh
pnpm --dir apps/forge exec node scripts/build-portable.mjs
pnpm --dir apps/forge exec node scripts/pilot/package.mjs /absolute/path/to/new-study
pnpm --dir apps/forge exec tsx scripts/pilot/smoke.ts /absolute/path/to/new-study
```

The smoke check uses temporary synthetic files and removes them. It supplies no participant evidence.

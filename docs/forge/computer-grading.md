# Grade a computer lab offline

This guide is for instructors. Use **Learn → Export work** to collect one `.bitloom.json` file per student. Rename each upload with a unique course identifier, for example `lab07.bitloom.json`. Keep identifiers and results in the course’s protected storage. A filename does not establish identity.

## Review a class from the browser

In **Teach → Review computer work → Open student work**, select two to 200 files at once. A single file opens directly. Choose **Grade through** to match the assignment. Use **Half adder** for the first lab. Changing between the nine introductory checkpoints reuses the initial results. **Forwarding lab** runs a separate eight-point assessment of the submitted forwarding table and assembly program. See the [advanced lab guide](forwarding-instructor.md) for the worked example and four additional points for reasoning. The browser reconstructs the allowed kit, ignores reported marks, and tests one file at a time in a local worker. If the browser blocks workers, use single-file review or the CLI.

- The counts describe files. **Needs repair** means the first problem was an attempted stage. **Missing stage** means the export ends before the checkpoint. An unscorable file has an empty score cell in the browser and CLI CSV. Check these cases manually. Gradescope uses a zero-point error result for invalid uploads.
- Choose a count or use **Show** to filter by first problem, warning or response. If one broken definition causes a cascade, discuss the earliest problem first. Each working stage still earns its point independently.
- Select a filename and expand a stage. Select a truth-table row or clock edge to see which source drives each input and its simulated value. Unconnected pins appear explicitly. **Back to class** restores the filter. Hardware points exclude explanations, hints, responses and the processor exercise.
- **Download all rows as CSV** includes hidden rows, their original selection numbers, outcomes and file identifiers. It omits source code, explanations, comments and replies. Repeated names remain separate. The duplicate check compares exact file bytes when Web Crypto is available. An empty SHA-256 field means this check was unavailable. Similar or identical files alone cannot establish misconduct.
- A downloaded copy includes the student's whole machine. Check the row number and filename against the protected roster before returning any work. **Download work with feedback** creates a new file with one target and one note. A new note replaces the previous exchange in that copy. Preserve earlier submissions separately. The learner opens it from **Learn → Resume from file** and can apply just the comment to newer work if that stage exists. Read their next response in Teach. A note and response are editable plain text.
- **Resume review** reopens the class after visiting another screen in the same tab. The selection and pending note are in memory until **Close review**, a full reload or closing the tab. End the review before changing users. Opening an editor copy can create a separate browser save. Use a staff profile and remove saved copies and downloads according to the course policy.

## Check one file

Open a terminal in the extracted teaching kit. Use Node.js 22 or newer. The command works offline and needs no dependency installation.

```sh
node forge-grade.mjs --computer lab07.bitloom.json
```

The grader reconstructs the fixed component kits, applies the submitted wiring and reruns each circuit. It ignores exported checks, recorded traces, completion marks and claims of success. The first wrong case shows the input or clock edge, expected output and observed value. **X** means the output could not be resolved. Use **Teach → Review computer work** to inspect a student's wiring and read their explanation.

## Choose the assignment boundary

Every assigned stage is worth one point. A stage receives the point only if all its required checks pass and its required inputs are wired. The default assignment includes all nine stages. To grade only the first three, run

```sh
node forge-grade.mjs --computer lab07.bitloom.json --through half
```

The checkpoint is inclusive. A student who submits only a correct half adder and its prerequisites earns 3/3 through `half`, or 3/9 on the complete assignment. Missing stages earn zero. There is no partial credit within a stage.

| Checkpoint | Stage | Scope | Cumulative points |
| --- | --- | --- | ---: |
| `not` | Inverter | Both input values | 1 |
| `and` | AND | All four input pairs | 2 |
| `half` | Half adder | Four input pairs, Sum and Carry | 3 |
| `full` | Full adder | Eight triples including carry-in | 4 |
| `word` | Four-bit adder | 256 input pairs, Sum, Carry and Overflow | 5 |
| `alu` | Arithmetic and logic | 512 input combinations for ADD and XOR | 6 |
| `cpu` | Accumulator | Eight clocked updates | 7 |
| `pipeline` | Instruction delay | Nine edges including pipeline fill | 8 |
| `computer` | Program execution | Nine edges for the loaded ROM plus a diagnostic ROM | 9 |

The first six checks exhaust the input space. The three clocked checks cover selected sequences. The final point requires a valid source draft that assembles to the loaded ROM. If the report says the draft differs, ask the student to load the intended source into ROM and export again.

## Grade the forwarding assignment

Use the following command to grade only the eight advanced criteria. The nine prerequisite circuits carry no points in this mode. The same option works with a folder and CSV or JSON output.

```sh
node forge-grade.mjs --computer forwarding-example.bitloom.json --through forwarding
```

The dedicated Gradescope package is `forwarding-autograder.zip`. Forwarding scores exclude the cache comparison and written explanations.

## Review the evidence

Read the learner's prediction and explanation separately. Hint use and activity records are self-reported and do not affect hardware points. A correct circuit alone cannot demonstrate an independent explanation, transfer to a new design or authorship.

The optional architecture exercise is advisory. The grader samples the reconstructed 32-bit adder. A passing adder lets it rerun the program with both cache sizes. The JSON field `advisory.processor.passed` reports agreement with the reference machine. The stricter `goal` also checks the assigned loop edit, stored result and cache behavior. A program may run correctly and miss the assignment goal. A failed intermediate adder leaves the processor check unavailable. These results do not change the nine-point score.

## Grade a folder

Put regular files ending in `.bitloom.json` directly inside one folder. Subfolders and other extensions are skipped. Check the number of results against the class list. An empty folder is an error.

```sh
node forge-grade.mjs --computer submissions --format csv --output marks.csv
node forge-grade.mjs --computer submissions --format json --output review.json
```

CSV contains one row per file in filename order, per-stage status, the first problem, version information and optional advisory checks. A leading apostrophe protects spreadsheet cells whose contents could be evaluated as formulas. JSON retains per-stage case counts, first mismatches and cache measurements. The grader omits source code and student-written explanations from both reports.

An invalid file gets an error entry. Processing continues with the next file. Review invalid entries manually before posting marks. Files over 500,000 bytes, unsupported formats, edited kits, missing fixed wiring and invalid pins are rejected. Suggested handling of command exit codes follows.

| Exit | Meaning |
| ---: | --- |
| 0 | Every assigned hardware point passed. Review optional checks and version warnings separately. |
| 1 | At least one assigned stage failed or was missing. The report is available. |
| 2 | Invalid input or configuration. A mixed batch still includes the other students' results. |

If the export names a different simulator version, the report flags it and scores the local rerun. Keep the original export, report and matching `forge-grade.mjs` together. The SHA-256 value identifies the exact bytes graded. It does not authenticate the student's file.

## Gradescope

For a single file, generate the Gradescope results format locally.

```sh
node forge-grade.mjs --computer lab07.bitloom.json --format gradescope --output results.json
```

To build the assignment from the repository, choose one of the commands below. Each generates `apps/forge-grader/computer-autograder.zip` with a checkpoint selected by the instructor. Save a copy before generating a different assignment.

```sh
pnpm --dir apps/forge-grader pack:computer
pnpm --dir apps/forge-grader pack:computer half
pnpm --dir apps/forge-grader pack:computer forwarding
```

Set the assignment total to match the checkpoint. Require one `.bitloom.json` upload. The package expects the Gradescope Linux environment and outbound access during image setup. The installed grader runs locally. Before publishing, run correct, incomplete and malformed exports in that course's hosted test environment. Local tests exercise the wrapper and bundled grader. They do not provision a hosted course.

For a standalone copy from source, run `pnpm --dir apps/forge-grader build` and use `apps/forge-grader/dist/forge-grade.mjs`.

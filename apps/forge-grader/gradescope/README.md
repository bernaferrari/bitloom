# Forge headless grader

From the repository run `pnpm --filter @signal-foundry/forge-grader grade --submission board.forge.json --tests tests.json`. Submissions accept Forge JSON, a text file containing a Forge share link, and Logisim `.circ` when the Forge importer is included. It never downloads URLs or runs student code. Exit codes: 0 = full marks, 1 = graded with failures, 2 = invalid input/configuration. `--format json` provides a machine-readable result; `--format gradescope --output results.json` writes Gradescope's format even when input is invalid.

Test files accept Logisim vectors (header `A B Y`, followed by values) or `forge-tests/1` JSON. See `tests.example.json`. Declare buses as `"A[8]"`; values may be decimal numbers or strings such as `"0xFF"`, `"0b10"`, or don't-care `"x"`. Each test has `name`, `points`, `inputs`, `outputs` and `rows`. Use `partial: true` for credit per row. Sequential tests use `steps`: `{"set":{"RST":1},"tick":1}`, then `{"set":{"RST":0},"tick":3,"expect":{"Q":3}}`. Each test starts a fresh simulated machine. Limits cap cycles and elapsed time. Hardware area and timing estimates are educational models, not synthesis sign-off.

Run `pnpm --filter @signal-foundry/forge-grader pack:gradescope` to create the upload ZIP. Replace its `tests.json` with your tests. The supplied setup installs the current Node 22 Linux runtime from nodejs.org into the standard Ubuntu base image and verifies the archive against the official SHA-256 release manifest. Image creation therefore needs outbound HTTPS and apt access. Gradescope provides `/autograder/submission` and `/autograder/results`. Upload exactly one student circuit or share-link text file. Keep tests and instructor reference circuits in the autograder source, never the student submission. Test the ZIP with both a correct and incorrect submission before publishing. Per-test visibility supports `visible`, `hidden`, `after_due_date`, and `after_published`.

Platform contract: [Gradescope specifications](https://gradescope-autograders.readthedocs.io/en/latest/specs/) and [base images](https://gradescope-autograders.readthedocs.io/en/latest/base_images/). Run the ZIP on Gradescope before assigning it; the local smoke check does not validate their hosted image.

## Guided computer assignments

Use the separate [computer grading guide](../../../docs/forge/computer-grading.md) for one learner, a folder of exports or a Gradescope assignment. Run `pnpm --dir apps/forge-grader pack:computer` from the repository root for nine stages or append a checkpoint such as `half` to assess just the first three. The resulting `computer-autograder.zip` includes the built-in circuit checks. Its wrapper expects one `.bitloom.json` export and obtains the checkpoint from the instructor's archive.

## RISC-V forwarding assignment

Use `pnpm --dir apps/forge-grader pack:computer forwarding` to build the separate eight-point grader. Keep a copy of `computer-autograder.zip` under a distinct filename before building a different checkpoint. Each of the eight forwarding checks earns one point. The supplied prerequisite hardware and the cache exercise earn no points here. Read the learner’s prediction and explanation in Teach and grade them separately.

To rehearse with a single file or score a folder of exports locally, build the grader and run these commands from the repository root.

```sh
pnpm --dir apps/forge-grader build
node apps/forge-grader/dist/forge-grade.mjs --computer example.bitloom.json --through forwarding
node apps/forge-grader/dist/forge-grade.mjs --computer submissions --through forwarding --format csv --output forwarding.csv
```

The CSV includes a status for each check. An empty score means the file could not be graded. Review those files manually. Gradescope reports an invalid upload as a zero with no tests and an error message. A valid submission without forwarding work receives zero on the eight checks.

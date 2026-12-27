# Instructor guide · A 32-bit branch decision

This independent, one-hour transfer task follows the guided computer lab. It asks learners to apply subtraction, signed overflow and multiplexing to a branch unit with RISC-V branch function encodings. It also works as a standalone exercise for a class familiar with two’s complement. Students design the logic in the general editor. They can choose a different implementation from the instructor’s circuit.

## Distribution

In the teaching kit, use the `alu32` folder. In the repository, the same materials live under `apps/forge-grader/examples/alu32`.

Give students **only** `Bitloom.html` and the contents of `alu32/student/`. Keep the instructor directory, this guide and the full teaching kit private if using the supplied assessment. A local file works without an account.

| Student file | Purpose |
| --- | --- |
| `LAB.md` | Predictions, pin contract, timing, build guidance and submission instructions |
| `starter.forge.json` | Three supplied inputs, six undriven outputs, partially wired arithmetic and branch components |
| `practice.txt` | Ten public examples for the editor's Test vectors dialog |

Collect an ordinary `.forge.json` download, two new rows of tests and a short explanation. This exercise is separate from the nine-point guided export. Its required interface is fixed, but the starter’s internal parts are editable.

## Rehearse before class

Use Node.js 22 or newer. From the extracted teaching kit run

```sh
node alu32/instructor/verify.mjs
node forge-grade.mjs --submission student.forge.json --tests alu32/instructor/tests.json
```

For a repository checkout use

```sh
pnpm --dir apps/forge-grader build
node apps/forge-grader/examples/alu32/instructor/verify.mjs
node apps/forge-grader/dist/forge-grade.mjs --submission student.forge.json --tests apps/forge-grader/examples/alu32/instructor/tests.json
```

The verification script checks every expected answer against independent integer arithmetic. It runs the CLI on the starter and reference. It also checks that driving signed LT with unsigned borrow, reversing equality or replacing TAKE with EQ loses the expected points. The original files stay untouched. Use `--format json --output review.json` for the first failing inputs and measured output values.

For Gradescope, use the **generic circuit autograder** with `alu32/instructor/tests.json` as its `tests.json`. Set ten automatic points and arrange separate collection of the written response and student vectors. The tests request visibility after the due date. Rehearse the correct and incomplete files in the course environment before release.

## Assessment

| Hardware behavior | Points | Private cases |
| --- | ---: | ---: |
| Wrapped 32-bit difference D | 2 | 48 |
| Equality EQ | 1 | 48 |
| Unsigned less than LTU | 1 | 48 |
| Signed overflow V | 2 | 48 |
| Signed less than LT | 2 | 48 |
| Branch TAKE | 2 | 192 |

Each group earns its points only when every row passes. The first five groups share 24 boundary pairs and 24 fixed additional pairs. The branch group applies all eight selector values to each boundary pair. None of the 432 output checks repeats a complete public input triple. This finite sample cannot prove correctness for every pair of 32-bit operands. Inspect the design to confirm it is combinational.

Award the final two points by hand.

- **One point for reasoning.** The student identifies the mathematical signed difference, its wrapped value, and the reason the signed and unsigned decisions disagree. They point to the relevant signal on their own circuit and explain the effect of overflow.
- **One point for transfer.** Both new cases give correct expected results, cover the two requested fault classes and come with a plausible explanation of what an incorrect design would do.

## Reference reasoning

Open `alu32/instructor/reference.forge.json` in Bitloom. The reference computes D with A plus the complement of B plus one. A low carry-out means unsigned borrow. Signed subtraction overflows when the operands differ in sign and the difference has a different sign from A. XOR the sign of D with the overflow flag to obtain signed less than. Other realizations, including comparing sign bits before comparing magnitude, are valid.

For the opening pair, the exact signed difference is −2,147,483,649. D wraps to `0x7fffffff`, so V and LT are 1, EQ and LTU are 0. Selector 100 takes the branch. Selector 110 skips it. For an unsigned wrap without signed overflow, try 3 minus 9.

If a student’s sign-only comparison passes many rows, ask them to find the first pair where D appears positive despite a negative mathematical result. If signed and unsigned branches always agree, ask what bit 31 means in each interpretation. If the flags are correct but the decision is wrong, hold A and B fixed and sweep all eight selector values.

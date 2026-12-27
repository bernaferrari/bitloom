import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Runs unmodified in the repository and in the extracted teaching kit.
const here = import.meta.dirname;
const cli = [
  resolve(here, "../../forge-grade.mjs"),
  resolve(here, "../../../dist/forge-grade.mjs"),
].find(existsSync);
assert(cli, "Build apps/forge-grader or run this script from the extracted teaching kit.");
const reference = join(here, "reference.forge.json");
const starter = resolve(here, "../student/starter.forge.json");
const publicCases = resolve(here, "../student/practice.txt");
const privateCases = join(here, "tests.json");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));

// The oracle uses exact integer comparisons rather than deriving order from circuit flags.
function oracle(a, b, fn) {
  const A = BigInt(a),
    B = BigInt(b),
    signed = (n) => BigInt.asIntN(32, n);
  const diff = signed(A) - signed(B);
  return {
    D: BigInt.asUintN(32, A - B),
    EQ: A === B,
    LTU: A < B,
    LT: signed(A) < signed(B),
    V: diff !== signed(diff),
    TAKE: [
      A === B,
      A !== B,
      false,
      false,
      signed(A) < signed(B),
      signed(A) >= signed(B),
      A < B,
      A >= B,
    ][fn],
  };
}

function checkOracle() {
  const publicInputs = new Set();
  for (const line of readFileSync(publicCases, "utf8")
    .split("\n")
    .filter((l) => l.startsWith("0x"))) {
    const [a, b, f, ...values] = line.split(/\s+/);
    const fn = Number("0b" + f);
    const result = oracle(a, b, fn);
    for (const [i, key] of ["D", "EQ", "V", "LT", "LTU", "TAKE"].entries()) {
      assert.equal(BigInt(values[i]), BigInt(result[key]), "Practice row " + line + " " + key);
    }
    publicInputs.add([a, b, fn].join(" "));
  }
  const encodings = new Set();
  for (const test of read(privateCases).tests) {
    for (const [a, b, fn, expected] of test.rows) {
      const key = test.outputs[0].split("[")[0];
      assert(!publicInputs.has([a, b, fn].join(" ")), "Repeated a public case");
      assert.equal(BigInt(expected), BigInt(oracle(a, b, fn)[key]), test.name + " " + [a, b, fn]);
      if (key === "TAKE") encodings.add(fn);
    }
  }
  assert.equal(encodings.size, 8);
}

function run(board, tests, status, score) {
  const child = spawnSync(
    process.execPath,
    [cli, "--submission", board, "--tests", tests, "--format", "json"],
    { encoding: "utf8", timeout: 30000 },
  );
  assert.equal(child.status, status, child.stderr || child.error?.message || child.stdout);
  const report = JSON.parse(child.stdout);
  assert.equal(report.score, score);
  return report;
}

checkOracle();
const practice = run(reference, publicCases, 0, 10);
assert.equal(practice.maxScore, 10);
const full = run(reference, privateCases, 0, 10);
assert.equal(full.maxScore, 10);
assert.equal(full.tests.length, 6);
const initial = run(starter, privateCases, 1, 0);
assert.equal(initial.tests.length, 6);

const dir = mkdtempSync(join(tmpdir(), "alu32-check-"));
try {
  function mutation(output, newSource, score, index) {
    const board = read(reference);
    const wire = board.circuits.branch.wires.find((w) => w.to.part === output);
    wire.from = newSource;
    const file = join(dir, output + ".forge.json");
    writeFileSync(file, JSON.stringify(board));
    const report = run(file, privateCases, 1, score);
    const test = report.tests[index];
    assert(!test.passed && test.firstMismatch);
    console.log("Rejected " + output + " mutation. " + test.details[0]);
  }
  mutation("lt", { part: "borrow", pin: "o" }, 8, 4);
  mutation("eq", { part: "unequal", pin: "o" }, 9, 1);
  mutation("take", { part: "eqtest", pin: "eq" }, 8, 5);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log("ALU32 passed. Starter 0/10, reference 10/10, all eight branch encodings verified.");

import { assembleRV, rvDecode, rvLine } from "../game/rvProgram";
import type { Project } from "../model/types";
import type { reviewEvidence } from "./evidence";
import { runForwardRV } from "./forwardHardware";
import {
  FORWARD_CRITERIA,
  type ForwardChoice,
  type ForwardLab,
  wrapForwardProgram,
} from "./forwarding";
import { buildWide } from "./wide";
export { FORWARD_RUBRIC } from "./forwarding";
export const FORWARD_IDS = FORWARD_CRITERIA.map((item) => item.id);

type Criterion = (typeof FORWARD_CRITERIA)[number];
type Outcome = { passed: boolean; detail: string };
type Checks = Record<Criterion["id"], Outcome>;
export type ForwardGrade = {
  score: number;
  results: (Criterion & Outcome)[];
};
type Run = ReturnType<typeof runForwardRV>;
export type ForwardTrial = {
  id: "control" | "stale" | "dropped";
  run: Run;
  stored: number | null;
  witness?: { frame: number; lane: "a" | "b"; expected: number; actual: number };
};
export type ForwardReport = {
  grade: ForwardGrade;
  trials: ForwardTrial[];
  problem?: string;
  pipeline?: Run;
};

// Validate the assembled instructions rather than searching the source text.
// Re-emit the small kernel before inserting it in the fixed three-pass driver.
// Labels, aliases and comments cannot redefine the loop, its counter or store.
export function forwardProgram(body: string) {
  let code;
  try {
    code = assembleRV(body);
  } catch (error) {
    if (error instanceof RangeError) throw Error("length");
    throw error;
  }
  if (code.length > 8) throw Error("length");
  let output = false;
  for (const word of code) {
    const op = rvDecode(word);
    if (!op || (op.op !== 51 && op.op !== 19) || op.rd === 31) throw Error("operation");
    if (op.rd === 10) output = true;
  }
  if (!output) throw Error("output");
  return wrapForwardProgram(code.map(rvLine).join("\n"));
}

// A fixed, independent test exercises a load-use dependency, a double write,
// the non-writing register, a store and a branch. It uses no student ROM.
const integrationProgram = `addi x2, x0, 3
addi x3, x0, 11
sw x3, 0(x0)
again:
lw x4, 0(x0)
add x5, x4, x2
addi x5, x5, 4
add x6, x5, x2
addi x0, x6, 7
add x7, x6, x0
addi x2, x2, -1
bne x2, x0, again
sw x7, 64(x0)
halt`;

function stored(run: Run) {
  const last = run.stores.at(-1);
  return last?.address === 64 ? last.value : null;
}

// Only a changed, defined operand in a retiring instruction and an observable
// final store count. A crash, timeout or coincidental selector difference does not.
function witness(control: Run, mutant: Run, row: number): ForwardTrial["witness"] {
  for (let i = 0; i < control.trace.length; i++) {
    const a = control.trace[i]!,
      b = mutant.trace[i];
    if (!b || a.pc !== b.pc || a.cycle !== b.cycle) return;
    if (a.blocked || b.blocked || a.pc === null) continue;
    for (const lane of ["a", "b"] as const) {
      const x = a[lane],
        y = b[lane];
      if (
        x.index !== row ||
        y.index !== row ||
        x.value === null ||
        y.value === null ||
        x.value === y.value
      )
        continue;
      return { frame: i, lane, expected: x.value, actual: y.value };
    }
  }
}

// Compute the score from named outcomes once, in rubric order. The browser,
// class CSV and command-line grader all consume this same list.
function grade(checks: Checks): ForwardGrade {
  const results = FORWARD_CRITERIA.map((item) => ({ ...item, ...checks[item.id] }));
  return { score: results.filter((item) => item.passed).length, results };
}

function tableChecks(choices: ForwardChoice[] | undefined, pending: string): Checks {
  const selection = (passed: boolean): Outcome => ({
    passed,
    detail: !choices ? pending : passed ? "Correct selection." : "Check the selected input.",
  });
  const deferred = { passed: false, detail: pending };
  return {
    register: selection(choices?.[0] === "raw"),
    memory: selection(choices?.[2] === "mem"),
    writeback: selection(choices?.[1] === "wb"),
    priority: selection(choices?.[3] === "mem"),
    zero: selection([4, 5, 6, 7].every((i) => choices?.[i] === "raw")),
    pipeline: deferred,
    stale: deferred,
    dropped: deferred,
  };
}

export function runForwardLab(
  wide: Project,
  { choices, source }: Pick<ForwardLab, "source" | "choices">,
): ForwardReport {
  const checks = tableChecks(
    choices,
    "Choose a source for every row before testing the processor.",
  );
  const trials: ForwardTrial[] = [];
  if (choices.includes("")) return { grade: grade(checks), trials, problem: "incomplete" };
  const pipeline = runForwardRV(wide, choices, integrationProgram);
  const verified = pipeline.passed && stored(pipeline) === 17;
  checks.pipeline = {
    passed: verified,
    detail: verified
      ? "The supplied pipeline test agrees with the instruction model."
      : "The supplied pipeline test failed.",
  };
  function blocked(problem: string, detail: string): ForwardReport {
    checks.stale = checks.dropped = { passed: false, detail };
    return { grade: grade(checks), trials, pipeline, problem };
  }
  let program;
  try {
    program = forwardProgram(source);
  } catch (error) {
    // An assembler message may contain student source. Keep it in the local
    // replay and use a fixed description for exported grading reports.
    return blocked(
      error instanceof Error ? error.message : "operation",
      "Check the program in Learn. Use 1–8 integer ALU instructions, preserve x31 and write x10.",
    );
  }
  const control = runForwardRV(wide, choices, program);
  const baseline = stored(control);
  trials.push({ id: "control", run: control, stored: baseline });
  const tablePass =
    checks.register.passed &&
    checks.memory.passed &&
    checks.writeback.passed &&
    checks.priority.passed &&
    checks.zero.passed;
  if (!tablePass || !verified || !control.passed || baseline === null)
    return blocked("repair", "Repair the table and verify the unmodified processor first.");

  for (const [id, row, choice] of [
    ["stale", 3, "wb"],
    ["dropped", 1, "raw"],
  ] as const) {
    const variant = [...choices];
    variant[row] = choice;
    const run = runForwardRV(wide, variant, program);
    const value = stored(run);
    const change = witness(control, run, row);
    const detected = !!change && value !== null && value !== baseline && !run.passed;
    trials.push({ id, run, stored: value, witness: change });
    checks[id] = {
      passed: detected,
      detail: detected
        ? "A changed operand affected the final store."
        : change
          ? "An operand changed. Carry that difference through to the final store at byte 64."
          : "Make a dependent instruction read a different value when this fault is present.",
    };
  }
  return { grade: grade(checks), trials, pipeline };
}

export function assessForwarding(review: ReturnType<typeof reviewEvidence>): ForwardGrade {
  const processor = review.project.computerPath.processor;
  if (!processor?.forwarding) return grade(tableChecks(undefined, "No forwarding lab submitted."));
  if (!review.advisory?.adder32.pass)
    return grade(
      tableChecks(processor.forwarding.choices, "Repair ADD32 before running the processor."),
    );
  return runForwardLab(buildWide(review.project, processor.chain), processor.forwarding).grade;
}

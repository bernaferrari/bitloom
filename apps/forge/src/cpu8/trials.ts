import { gradeProgram, type ProgramGrade, type ProgramPuzzle } from "./grade";
import { PUZZLES, type PuzzleWithRef } from "./puzzles";

type Trial = PuzzleWithRef &
  ProgramPuzzle & {
    base: string;
    hint: "shortLoop" | "countDown" | "oneSpill";
    initial: ProgramPuzzle["par"];
  };

// The standard solution is the workpiece. The faster solution is executable proof
// that both limits can be reached on exactly the same inputs.
function trial(
  base: string,
  hint: Trial["hint"],
  extra: ProgramPuzzle["tests"],
  reference: string,
): Trial {
  const p = PUZZLES.find((p) => p.id === base)!;
  const tests = p.tests.concat(extra);
  function measure(src: string) {
    const { size, steps } = gradeProgram(src, { ...p, tests });
    return { size, steps };
  }
  return {
    ...p,
    id: "sprint-" + base,
    base,
    hint,
    tests,
    starter: p.reference,
    reference,
    initial: measure(p.reference),
    par: measure(reference),
  };
}

export const TRIALS = [
  trial(
    "sum",
    "shortLoop",
    [
      { inputs: [200, 100, 0], expect: [44] },
      { inputs: [12, 3, 7, 1, 42, 0], expect: [65] },
    ],
    `loop: ADD(R1, R0, R1)
IN(R0)
BNE(R0, loop)
OUT(R1)
HALT()`,
  ),
  trial(
    "mul",
    "countDown",
    [
      { inputs: [17, 16], expect: [16] },
      { inputs: [255, 1], expect: [255] },
    ],
    `IN(R0)
IN(R1)
BEQ(R1, done)
loop: ADD(R2, R0, R2)
ADDC(R1, -1, R1)
BNE(R1, loop)
done: OUT(R2)
HALT()`,
  ),
  trial(
    "reverse",
    "oneSpill",
    [
      { inputs: [0, 5, 200, 255], expect: [255, 200, 5, 0] },
      { inputs: [78, 91, 4, 32], expect: [32, 4, 91, 78] },
    ],
    `IN(R0)
ST(R0, 0, R3)
IN(R1)
IN(R2)
IN(R0)
OUT(R0)
OUT(R2)
OUT(R1)
LD(R3, 0, R0)
OUT(R0)
HALT()`,
  ),
];

export function trialFor(id: string) {
  return TRIALS.find((t) => t.id === id);
}

export function meetsTarget(grade: ProgramGrade, puzzle: ProgramPuzzle) {
  return grade.pass && grade.size <= puzzle.par.size && grade.steps <= puzzle.par.steps;
}

export type TrialRecord = { size: number; steps: number; src: string };

export function readRecord(store: string): TrialRecord | null {
  try {
    const r = JSON.parse(localStorage.getItem(store + ":best") ?? "null");
    if (
      r &&
      Number.isSafeInteger(r.size) &&
      r.size > 0 &&
      Number.isSafeInteger(r.steps) &&
      r.steps > 0 &&
      typeof r.src === "string"
    )
      return r;
  } catch {
    // Missing storage does not prevent a run.
  }
  return null;
}

export function saveRecord(
  store: string,
  src: string,
  grade: ProgramGrade,
  prev: TrialRecord | null,
  goal: ProgramPuzzle["par"],
) {
  // An overlong unrolled program must never displace a qualifying run.
  if (!grade.pass || grade.size > goal.size) return prev;
  const { size, steps } = grade;
  if (prev && (prev.steps < steps || (prev.steps === steps && prev.size <= size))) return prev;
  const record = { size, steps, src };
  try {
    localStorage.setItem(store + ":best", JSON.stringify(record));
  } catch {
    // Keep the record in memory until the player leaves.
  }
  return record;
}

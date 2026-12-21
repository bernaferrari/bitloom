import { assemble } from "./asm";
import { decode, ZERO } from "./isa";
import { MiniBeta } from "./sim";

/** A programming puzzle: write a Mini-Beta program that turns each test's inputs into its outputs. */
export interface ProgramPuzzle {
  id: string;
  title: string;
  story: string;
  starter: string;
  tests: { inputs: number[]; expect: number[] }[];
  /** Each expected value must be produced by a subroutine linked through R2. */
  requiresHelper?: boolean;
  /** Instruction count and total cycles of the reference solution. */
  par: { size: number; steps: number };
}

export interface ProgramGrade {
  pass: boolean;
  size: number;
  steps: number;
  results: { pass: boolean; got: number[]; expect: number[]; inputs: number[]; why?: string }[];
}

export function gradeProgram(src: string, pz: ProgramPuzzle): ProgramGrade {
  const prog = assemble(src);
  if (prog.errors.length) return { pass: false, size: prog.words.length, steps: 0, results: [] };
  return gradeWords(prog.words, pz);
}

/** Inspect executed words so renamed instructions work and dead code cannot satisfy the lesson. */
function runWithHelper(machine: MiniBeta, expected: number[]) {
  let returnTo: number | undefined;
  let produced = false;
  let completed = 0;
  while (!machine.finished) {
    const step = machine.step();
    const { op, ra, rc } = decode(step.word);
    if (op.name === "BEQ" && ra === ZERO && rc === 2) {
      returnTo = step.wrote?.value;
      produced = false;
    } else if (returnTo !== undefined) {
      if (op.name === "JMP" && ra === 2 && machine.pc === returnTo) {
        if (produced) completed++;
        returnTo = undefined;
      } else if (completed < expected.length && (step.wrote?.value === expected[completed] || step.out === expected[completed])) {
        produced = true;
      }
    }
  }
  return completed === expected.length;
}

/** Grade already-assembled Mini-Beta words (from any assembler, including your own language). */
export function gradeWords(words: number[], pz: Pick<ProgramPuzzle, "tests" | "requiresHelper">): ProgramGrade {
  let steps = 0;
  const results = pz.tests.map((t) => {
    const m = new MiniBeta(words, t.inputs);
    const helperPassed = pz.requiresHelper ? runWithHelper(m, t.expect) : true;
    if (!pz.requiresHelper) m.run();
    steps += m.steps;
    const outputsMatch = m.halted && m.outputs.length === t.expect.length && m.outputs.every((v, i) => v === t.expect[i]);
    const pass = outputsMatch && helperPassed;
    let why: string | undefined;
    if (m.starved) why = "It asked for more inputs than there are.";
    else if (!m.halted && m.pc >= words.length) why = "The program ran out of instructions. End with HALT().";
    else if (!m.halted) why = "It never reached HALT() — is a loop missing its exit?";
    else if (m.outputs.length < t.expect.length) why = "It stopped before writing every output.";
    else if (m.outputs.length > t.expect.length) why = "It wrote more outputs than expected.";
    else if (!outputsMatch) why = "Some outputs have the wrong value.";
    else if (!helperPassed) why = "Double each number in a helper called with BR(label, R2) and return with JMP(R2).";
    return { pass, got: m.outputs, expect: t.expect, inputs: t.inputs, why };
  });
  return { pass: results.every((r) => r.pass), size: words.length, steps, results };
}

/** ★★★ at or under par size, ★★ within 50%, ★ for any working program. */
export const programStars = (g: ProgramGrade, pz: ProgramPuzzle) => (!g.pass ? 0 : g.size <= pz.par.size ? 3 : g.size <= pz.par.size * 1.5 ? 2 : 1);


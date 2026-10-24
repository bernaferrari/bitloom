import { assemble } from "./asm";
import { MiniBeta } from "./sim";

/** A programming puzzle: write a Mini-Beta program that turns each test's inputs into its outputs. */
export interface ProgramPuzzle {
  id: string;
  title: string;
  story: string;
  starter: string;
  tests: { inputs: number[]; expect: number[] }[];
  /** Par: fewest instructions in the reference solution, and the steps it takes over all tests. */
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

/** Grade already-assembled Mini-Beta words (from any assembler, including your own language). */
export function gradeWords(words: number[], pz: Pick<ProgramPuzzle, "tests">): ProgramGrade {
  let steps = 0;
  const results = pz.tests.map((t) => {
    const m = new MiniBeta(words, t.inputs).run();
    steps += m.steps;
    const pass = m.halted && m.outputs.length === t.expect.length && m.outputs.every((v, i) => v === t.expect[i]);
    // a friendly reason when it's wrong
    const why = pass
      ? undefined
      : !m.halted && m.starved
        ? "It asked for more inputs than there are."
        : !m.halted
          ? "It never reached HALT() — is a loop missing its exit?"
          : m.outputs.length < t.expect.length
            ? "It stopped before writing every output."
            : m.outputs.length > t.expect.length
              ? "It wrote more outputs than expected."
              : "Some outputs have the wrong value.";
    return { pass, got: m.outputs, expect: t.expect, inputs: t.inputs, why };
  });
  return { pass: results.every((r) => r.pass), size: words.length, steps, results };
}

/** ★★★ at or under par size, ★★ within 50%, ★ for any working program. */
export const programStars = (g: ProgramGrade, pz: ProgramPuzzle) => (!g.pass ? 0 : g.size <= pz.par.size ? 3 : g.size <= pz.par.size * 1.5 ? 2 : 1);


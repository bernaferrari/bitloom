import { gradeProgram, type ProgramPuzzle } from "./grade";
import { PUZZLES, type PuzzleWithRef } from "./puzzles";

/**
 * The step after your CPU works: the same Countdown, written in an assembly language you designed.
 * The bits are fixed by the hardware; the words are yours. It lives beside the chapter's programs
 * (not in PUZZLES, which the Mini-Beta finale runs with the built-in assembler).
 */
const countdown = PUZZLES.find((p) => p.id === "countdown")!;

const RAW: PuzzleWithRef = {
  id: "own-asm",
  title: "Your own language",
  story: "Your Mini-Beta reads bits, not words. Design the words: rename instructions or change their operand order in the instruction set, then write Countdown in your language.",
  idea: "An assembler is only a translator. Same bits, any words you choose.",
  starter: "",
  reference: countdown.reference,
  tests: countdown.tests,
};

export const LANGUAGE_PUZZLE: PuzzleWithRef & ProgramPuzzle = (() => {
  const g = gradeProgram(RAW.reference, { ...RAW, par: { size: 0, steps: 0 } });
  return { ...RAW, par: { size: g.size, steps: g.steps } };
})();

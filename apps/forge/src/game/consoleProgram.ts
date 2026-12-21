import { columns, type Run } from "./pixelRun";
import { assemble } from "../cpu8/asm";
import { failureText, friendly, runCpu } from "../cpu8/harness";
import { MiniBeta } from "../cpu8/sim";
import type { Project } from "../model/types";

export const demoProgram = `LDI(1, R0)
OUT(R0)  | right
LDI(2, R0)
OUT(R0)  | down
HALT()`;

type ConsoleStep = { pc: number; instruction: string; output?: number };
type ConsoleTrace = { error?: string; steps: ConsoleStep[] };
const maxCycles = 128;
const fail = (error: string): ConsoleTrace => ({ error, steps: [] });

/** Trace one run before moving the player. A failed run produces no game actions. */
export function runConsoleProgram(source: string, cpu?: Project): ConsoleTrace {
  const { words, lines, errors } = assemble(source);
  const first = errors[0];
  if (first) return fail(`Line ${first.line}. ${first.message}`);
  if (!words.length)
    return fail("Write an instruction to start. Try LDI(1, R0) followed by OUT(R0).");

  const steps: ConsoleStep[] = [];
  const inputError = (pc: number) =>
    fail(`Line ${lines[pc]}. IN is unavailable on this console. Load a value with LDI instead.`);
  const invalidButton = (pc: number, output: number) =>
    fail(
      `Line ${lines[pc]}. OUT sent ${output}. Use 0 for up, 1 for right, 2 for down, 3 for left, 4 to flip or 5 to undo.`,
    );

  if (cpu) {
    try {
      const run = runCpu(cpu, words, [], "Console", { maxCycles, keep: maxCycles });
      for (const cycle of run.cycles) {
        if (cycle.want.inrd) return inputError(cycle.want.pc);
        if (!cycle.ok || cycle.pc === "X")
          return fail(failureText(run) || "The CPU did not provide a valid program counter.");
        const step: ConsoleStep = { pc: cycle.pc, instruction: cycle.text };
        if (cycle.outen === 1 && cycle.out !== "X") {
          if (cycle.out > 5) return invalidButton(cycle.pc, cycle.out);
          step.output = cycle.out;
        }
        steps.push(step);
      }
      if (!run.pass) return fail(failureText(run) || "The saved CPU could not run this program.");
    } catch {
      return fail("The saved CPU could not start. Check its wiring and try again.");
    }
  } else {
    const machine = new MiniBeta(words);
    while (!machine.halted && machine.pc < words.length) {
      if (steps.length >= maxCycles)
        return fail(
          `The program exceeded ${maxCycles} instructions. Check your loop or add HALT().`,
        );
      const { pc, word, out } = machine.step();
      if (machine.starved) return inputError(pc);
      const step: ConsoleStep = { pc, instruction: friendly(word, pc) };
      if (out !== undefined) {
        if (out > 5) return invalidButton(pc, out);
        step.output = out;
      }
      steps.push(step);
    }
  }
  return { steps };
}

export const controls = ["up", "right", "down", "left", "a", "b"] as const;

// The undo history contains only successful moves, including a flip in place.
// Two instructions per move plus HALT must fit in one CPU trace.
export function recordMoves(run: Run) {
  if (!run.moves || run.moves !== run.previous.length || run.moves * 2 + 1 > maxCycles) return;
  const commands = run.previous.map((from, i) => {
    const next = run.previous[i + 1] ?? run;
    const delta = next.position - from.position;
    const code =
      from.bit !== next.bit
        ? 4
        : Math.abs(delta) < columns
          ? delta > 0
            ? 1
            : 3
          : delta > 0
            ? 2
            : 0;
    return code;
  });
  const lines = commands.map((code) => {
    return `LDI(${code}, R0)\nOUT(R0)  | ${code === 4 ? "flip" : controls[code]}`;
  });
  return { board: run.board, commands, source: [...lines, "HALT()"].join("\n") };
}

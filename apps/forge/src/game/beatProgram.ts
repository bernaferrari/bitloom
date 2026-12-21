import type { Project } from "../model/types";
import { assemble } from "../cpu8/asm";
import { failureText, runCpu } from "../cpu8/harness";
import { MiniBeta } from "../cpu8/sim";
import { on, steps, type Mix } from "./logicLoops";

// The three instrument wires make one input word per step. The low bits
// are kick, snare and hi-hat respectively. OUT clocks the next column.
export function packSteps(masks: readonly number[]) {
  return steps.map((i) => masks.reduce((word, m, k) => word | (on(m, i) << k), 0));
}
export function unpackSteps(words: readonly number[]) {
  return [0, 1, 2].map((k) => words.reduce((mask, w, i) => mask | (on(w, k) << i), 0));
}
export function asStudio(masks: readonly number[], bpm: number): Mix {
  return { bpm, tracks: masks.map((a) => ({ op: "or", a, b: 0, offset: 0 })) };
}
export function drumScore(masks: number[]) {
  let last = -1;
  const lines: string[] = [];
  for (const n of packSteps(masks)) {
    if (n === 0) {
      lines.push("OUT(R3)");
      continue;
    }
    if (last !== n) lines.push("LDI(" + n + ", R0)");
    lines.push("OUT(R0)");
    last = n;
  }
  return [...lines, "HALT()"].join("\n");
}
function loop(body: string) {
  return "LDI(16, R2)\nbeat: IN(R0)\n" + body + "\nADDC(R2, -1, R2)\nBNE(R2, beat)\nHALT()";
}
export const effects = [
  loop("OUT(R0)"),
  loop("LDI(4, R1)\nXOR(R0, R1, R0)\nOUT(R0)"),
  loop("OR(R0, R1, R1)\nOUT(R1)\nMOVE(R0, R1)"),
  loop("OUT(R1)\nMOVE(R0, R1)"),
];
export type BeatResult =
  | { ok: true; masks: number[]; lines: number[]; cycles: number }
  | { ok: false; reason: "syntax" | "halt" | "inputs" | "count" | "range" | "cpu"; detail: string };

export function runBeat(source: string, masks: number[], project?: Project): BeatResult {
  const { words, lines, errors } = assemble(source);
  if (errors[0])
    return { ok: false, reason: "syntax", detail: errors[0].line + " · " + errors[0].message };
  const queue = packSteps(masks);
  const cpu = new MiniBeta(words, queue);
  const outputs: number[] = [];
  const budget = 192;
  while (!cpu.halted && cpu.pc < words.length && cpu.steps < budget && !cpu.starved) {
    const step = cpu.step();
    if (step.out !== undefined) {
      if (step.out > 7)
        return { ok: false, reason: "range", detail: step.out + " · OUT @ " + lines[step.pc] };
      outputs.push(lines[step.pc]!);
    }
  }
  if (cpu.starved) return { ok: false, reason: "inputs", detail: "IN > 16" };
  if (!cpu.halted) return { ok: false, reason: "halt", detail: cpu.steps + " / " + budget };
  if (outputs.length !== 16)
    return { ok: false, reason: "count", detail: "OUT × " + outputs.length };
  if (project) {
    try {
      const run = runCpu(project, words, queue, "Logic Loops", { maxCycles: budget, keep: budget });
      if (!run.pass || run.got.length !== 16)
        return { ok: false, reason: "cpu", detail: failureText(run) };
      return { ok: true, masks: unpackSteps(run.got), lines: outputs, cycles: run.cycles.length };
    } catch {
      return { ok: false, reason: "cpu", detail: "Mini-Beta" };
    }
  }
  return { ok: true, masks: unpackSteps(cpu.outputs), lines: outputs, cycles: cpu.steps };
}

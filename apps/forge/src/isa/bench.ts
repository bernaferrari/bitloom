import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { disassembleIsa } from "./assemble";
import { fieldByName, putBits, stride, type IsaSpec } from "./spec";

/**
 * Runs a program in YOUR instruction set on YOUR CPU circuit. There is no reference machine for an
 * instruction set you invented, so the judge is the output: the program passes when the circuit
 * writes exactly the expected values.
 *
 * The circuit uses the same pins as the CPU chapter (src/cpu8/harness.ts):
 *   inputs   INSTR[width]  the instruction at PC (the bench is the program memory)
 *            IN[8]         the next input value        CLK, RST   clock, and reset for one cycle
 *   outputs  PC[8]         address of the instruction to run
 *            OUT[8]        value written to the output    OUTEN[1]  "this instruction writes OUT"
 *            INRD[1]       "this instruction reads IN" (optional)
 *
 * A program stops when PC stays where it is after a clock edge (a jump to itself), or runs past
 * the last instruction.
 */

type Val = number | "X";

export interface BenchCycle {
  n: number;
  pc: number;
  word: number;
  text: string;
  out?: number;
  read?: number;
}

export type BenchFailCode = "noCircuit" | "noPin" | "unstable" | "budget" | "pcX" | "outenX" | "outX" | "wrongOut" | "extraOut" | "fewOut" | "timeout" | "misaligned";

export interface BenchFailure {
  code: BenchFailCode;
  vars: Record<string, string | number>;
  /** Index into cycles, when a cycle is to blame. */
  at?: number;
}

export interface BenchRun {
  inputs: number[];
  expect: number[];
  got: number[];
  cycles: BenchCycle[];
  pass: boolean;
  failure?: BenchFailure;
}

export interface BenchOptions {
  maxCycles?: number;
  /** Encoding of a do-nothing instruction, fed during reset (default: the spec's NOP, else 0). */
  nop?: number;
}

const findIO = (c: Circuit, label: string, dir: "input" | "output"): Part | undefined => c.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);

/** Does this circuit have the pins a CPU needs to run programs? */
export function cpuPins(project: Project): { ok: boolean; instrBits?: number; missing: string[] } {
  const main = project.circuits[project.main];
  if (!main) return { ok: false, missing: ["INSTR", "CLK", "PC", "OUT", "OUTEN"] };
  const missing: string[] = [];
  const need: [string, "input" | "output"][] = [
    ["INSTR", "input"],
    ["CLK", "input"],
    ["PC", "output"],
    ["OUT", "output"],
    ["OUTEN", "output"],
  ];
  for (const [l, d] of need) if (!findIO(main, l, d)) missing.push(l);
  const instr = findIO(main, "INSTR", "input");
  const bits = instr ? Number(instr.props?.bits ?? 1) : undefined;
  return { ok: !missing.length, ...(bits ? { instrBits: bits } : {}), missing };
}

export function runOnCircuit(project: Project, spec: IsaSpec, words: number[], inputs: number[], expect: number[], opts: BenchOptions = {}): BenchRun {
  const maxCycles = opts.maxCycles ?? 4000;
  const run: BenchRun = { inputs, expect, got: [], cycles: [], pass: false };
  const fail = (code: BenchFailCode, vars: Record<string, string | number> = {}, at?: number) => {
    run.failure = { code, vars, ...(at !== undefined ? { at } : {}) };
    return run;
  };
  const main = project.circuits[project.main];
  if (!main) return fail("noCircuit");
  const pins = cpuPins(project);
  if (!pins.ok) return fail("noPin", { pin: pins.missing.join(", ") });

  const e = new Engine();
  e.compile(project, project.main);
  const pin = (l: string, d: "input" | "output") => findIO(main, l, d);
  const ins = { INSTR: pin("INSTR", "input")!, IN: pin("IN", "input"), CLK: pin("CLK", "input")!, RST: pin("RST", "input") };
  const outs = { PC: pin("PC", "output")!, OUT: pin("OUT", "output")!, OUTEN: pin("OUTEN", "output")!, INRD: pin("INRD", "output") };
  let failure = e.settleFailure;
  const set = (p: Part | undefined, v: number) => {
    if (p) e.setInput(p.id, v);
    failure ??= e.settleFailure;
  };
  const read = (p: Part | undefined, bits: number): Val => {
    if (!p) return 0;
    const { v, u } = e.value(e.netAt(p.id, "i", "in"), bits);
    return u ? "X" : v;
  };
  const nop = opts.nop ?? nopWord(spec);

  for (const p of [ins.INSTR, ins.IN, ins.CLK, ins.RST]) set(p, 0);
  set(ins.RST, 1);
  set(ins.INSTR, nop);
  set(ins.CLK, 1);
  set(ins.CLK, 0);
  set(ins.RST, 0);
  if (failure) return fail(failure === "budget" ? "budget" : "unstable");

  const unit = stride(spec);
  let inPtr = 0;
  for (let n = 1; n <= maxCycles; n++) {
    const pc = read(outs.PC, 8);
    if (pc === "X") return fail("pcX", { n }, run.cycles.length - 1);
    if (pc % unit) return fail("misaligned", { pc, unit }, run.cycles.length - 1);
    const index = pc / unit;
    if (index >= words.length) {
      // ran past the last instruction: the program is over
      break;
    }
    const word = words[index]!;
    const text = disassembleIsa(spec, word, pc);
    set(ins.INSTR, word);
    set(ins.IN, inputs[inPtr] ?? 0);
    const outen = read(outs.OUTEN, 1);
    const out = read(outs.OUT, 8);
    const inrd = outs.INRD ? read(outs.INRD, 1) : 0;
    set(ins.CLK, 1);
    const next = read(outs.PC, 8);
    set(ins.CLK, 0);
    const cyc: BenchCycle = { n, pc, word, text };
    if (inrd === 1) cyc.read = inputs[inPtr++] ?? 0;
    run.cycles.push(cyc);
    const at = run.cycles.length - 1;
    if (failure) return fail(failure === "budget" ? "budget" : "unstable", { n, text }, at);
    if (outen === "X") return fail("outenX", { n, text, pc }, at);
    if (outen === 1) {
      if (out === "X") return fail("outX", { n, text, pc }, at);
      cyc.out = out;
      const k = run.got.length;
      run.got.push(out);
      if (k >= expect.length) return fail("extraOut", { n, text, pc, v: out }, at);
      if (out !== expect[k]) return fail("wrongOut", { n, text, pc, k: k + 1, want: expect[k]!, v: out }, at);
    }
    if (next === pc) break;
    if (n === maxCycles) return fail("timeout", { n: maxCycles }, at);
  }
  if (run.got.length < expect.length) return fail("fewOut", { got: run.got.length, want: expect.length }, run.cycles.length - 1);
  run.pass = true;
  return run;
}

/** The NOP instruction's word, if the spec has one. */
export function nopWord(spec: IsaSpec): number {
  const o = spec.ops.find((x) => x.name.toUpperCase() === "NOP" && !x.operands.length);
  if (!o) return 0;
  let w = 0;
  for (const [n, v] of Object.entries(o.fixed)) {
    const f = fieldByName(spec, n);
    if (f) w = putBits(w, f, v === "pc" ? 0 : v);
  }
  return w;
}

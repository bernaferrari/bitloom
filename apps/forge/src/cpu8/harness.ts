import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { assemble } from "./asm";
import { IN_ADDR, OUT_ADDR, ZERO, decode, disassemble, encode, reg } from "./isa";
import { MiniBeta } from "./sim";

/**
 * The CPU test harness: runs a Mini-Beta program on a *circuit* and checks it, instruction by
 * instruction, against the reference simulator. This is the judge for the "Your own CPU" chapter
 * and for "Run on your CPU" in the program lab.
 *
 * The circuit talks to the world through level terminals (labelled input and output parts):
 *   inputs   INSTR[16]  the instruction at PC (the harness is the instruction memory)
 *            IN[8]      the next input value
 *            CLK, RST   clock, and reset (high for the first cycle only)
 *   outputs  PC[8]      address of the instruction to run
 *            OUT[8]     value written to the output
 *            OUTEN[1]   this instruction writes an output (ST to 0xFF)
 *            INRD[1]    this instruction reads an input (LD from 0xFE)
 * IN and INRD may be missing on levels whose programs never read input.
 *
 * One cycle: read PC, feed INSTR = rom[PC] and IN = next input, let it settle, sample
 * OUTEN/OUT/INRD, then one rising clock edge. INRD = 1 consumes the input.
 *
 * When something differs from the reference, the run stops at that first cycle and says, in plain
 * words, which instruction it was, what should have happened, what the circuit did, and (when a
 * register is to blame) which earlier instruction set that register.
 */

export interface CpuProgram {
  name: string;
  src: string;
  /** Input queues, one per run. A program without input runs once with []. */
  tests: number[][];
}

export interface CpuSpec {
  programs: CpuProgram[];
}

type Val = number | "X";

export interface CpuCycle {
  /** 1-based: the n-th instruction executed. */
  n: number;
  pc: Val;
  word: number;
  /** Friendly assembly, e.g. "OUT(R0)" or "ADDC(R0, -1, R0)". */
  text: string;
  input?: number;
  outen: Val;
  out: Val;
  inrd: Val;
  nextPc: Val;
  /** What the reference did on this cycle. */
  want: { pc: number; out?: number; inrd: boolean; nextPc: number };
  ok: boolean;
  registers?: Val[];
  write?: {reg:number; value:number};
  mismatch?: {reg:number; expected:number; actual:Val};
}

export interface CpuFailure {
  /** Index into `cycles` of the first cycle that went wrong (or -1 before the first). */
  at: number;
  message: string;
  /** A second sentence: the likely cause, when we can name one. */
  cause?: string;
}

export interface CpuRun {
  settleFailure?: "feedback" | "budget";
  name: string;
  inputs: number[];
  /** What the reference writes. */
  expect: number[];
  /** What your circuit wrote. */
  got: number[];
  cycles: CpuCycle[];
  pass: boolean;
  failure?: CpuFailure;
}

export interface HarnessOptions {
  /** Stop after this many instructions (default 4000). */
  maxCycles?: number;
  /** Check PC every cycle (default). When false, only the output stream is compared. */
  comparePc?: boolean;
  /** Keep at most this many cycles in the trace (default 600). */
  keep?: number;
  /** Optional internal register probes in an editable machine. */
  registers?: readonly string[];
}

/** ADD(R3, R3, R3): writes nothing. Fed while RST is high, so the reset cycle can't change any state. */
export const NOP = encode(0x0, ZERO, ZERO, ZERO);

const signed8 = (v: number) => (v & 0x80 ? v - 256 : v);

/** Disassemble the way people write it: macros where they apply, negative literals for ADDC. */
export function friendly(word: number, pc?: number): string {
  const { op, rc, ra, rb, lit } = decode(word);
  switch (op.name) {
    case "ADDC":
      if (ra === ZERO) return `LDI(${lit}, ${reg(rc)})`;
      return `ADDC(${reg(ra)}, ${signed8(lit)}, ${reg(rc)})`;
    case "ADD":
      if (rb === ZERO && (word & 0xfc) === 0 && ra !== ZERO) return `MOVE(${reg(ra)}, ${reg(rc)})`;
      break;
    case "ST":
      if (ra === ZERO && lit === OUT_ADDR) return `OUT(${reg(rc)})`;
      break;
    case "LD":
      if (ra === ZERO && lit === IN_ADDR) return `IN(${reg(rc)})`;
      break;
    case "BEQ":
      if (ra === ZERO && rc === ZERO) return pc !== undefined && lit === pc ? "HALT()" : `BR(${lit})`;
      if (ra === ZERO) return `BR(${lit}, ${reg(rc)})`;
      return rc === ZERO ? `BEQ(${reg(ra)}, ${lit})` : `BEQ(${reg(ra)}, ${lit}, ${reg(rc)})`;
    case "BNE":
      return rc === ZERO ? `BNE(${reg(ra)}, ${lit})` : `BNE(${reg(ra)}, ${lit}, ${reg(rc)})`;
    case "JMP":
      return rc === ZERO ? `JMP(${reg(ra)})` : `JMP(${reg(ra)}, ${reg(rc)})`;
  }
  return disassemble(word);
}

const isSelfBranch = (word: number, pc: number) => {
  const { op, lit } = decode(word);
  return (op.name === "BEQ" || op.name === "BNE") && lit === pc;
};

function findIO(c: Circuit, label: string, dir: "input" | "output"): Part | undefined {
  return c.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);
}

/** Assemble once; throws on a broken built-in program (they are tested). */
const cache = new Map<string, number[]>();
export function words(src: string): number[] {
  let w = cache.get(src);
  if (!w) {
    const p = assemble(src);
    if (p.errors.length) throw new Error(`program doesn't assemble: ${p.errors[0]!.message}`);
    w = p.words;
    cache.set(src, w);
  }
  return w;
}

/** What the reference writes: run until HALT() or until it runs off the end of the program. */
export function referenceOutputs(rom: number[], inputs: number[], max = 4000): number[] {
  const m = new MiniBeta(rom, inputs);
  while (!m.halted && !m.starved && m.pc < rom.length && m.steps < max) m.step();
  return m.outputs;
}

/** Run one program with one input queue on the circuit and compare with the reference. */
export function runCpu(project: Project, rom: number[], inputs: number[], name = "program", opts: HarnessOptions = {}): CpuRun {
  const maxCycles = opts.maxCycles ?? 4000;
  const comparePc = opts.comparePc ?? true;
  const keep = opts.keep ?? 600;
  const expect = referenceOutputs(rom, inputs, maxCycles);
  const run: CpuRun = { name, inputs, expect, got: [], cycles: [], pass: false };
  const fail = (at: number, message: string, cause?: string) => {
    run.failure = { at, message, ...(cause ? { cause } : {}) };
    if (at >= 0 && run.cycles[at]) run.cycles[at]!.ok = false;
    return run;
  };

  const main = project.circuits[project.main];
  if (!main) return fail(-1, "There's no circuit to run.");
  const e = new Engine();
  e.compile(project, project.main);
  const pin = (label: string, dir: "input" | "output") => findIO(main, label, dir);
  const ins = { INSTR: pin("INSTR", "input"), IN: pin("IN", "input"), CLK: pin("CLK", "input"), RST: pin("RST", "input") };
  const outs = { PC: pin("PC", "output"), OUT: pin("OUT", "output"), OUTEN: pin("OUTEN", "output"), INRD: pin("INRD", "output") };
  for (const [k, p] of Object.entries({ INSTR: ins.INSTR, CLK: ins.CLK, PC: outs.PC, OUT: outs.OUT, OUTEN: outs.OUTEN })) if (!p) return fail(-1, `This circuit has no ${k} pin, so it can't run programs.`);
  const set = (p: Part | undefined, v: number) => {
    if (p) e.setInput(p.id, v);
    if (e.settleFailure) run.settleFailure ??= e.settleFailure;
  };
  const read = (p: Part | undefined, bits: number): Val => {
    if (!p) return 0;
    const { v, u } = e.value(e.netAt(p.id, "i", "in"), bits);
    return u ? "X" : v;
  };
  const unsettled = (at: number, prefix = "") => fail(at, prefix + (run.settleFailure === "budget"
    ? "The simulator reached its evaluation limit before the signals settled. This result is inconclusive."
    : "A sequence of signal changes repeated. Check for an output wired back to its input."));
  if (e.settleFailure) run.settleFailure = e.settleFailure;

  // Reset: RST high for one cycle with a harmless instruction, one rising edge, then RST low.
  for (const p of [ins.INSTR, ins.IN, ins.CLK, ins.RST]) set(p, 0);
  set(ins.RST, 1);
  set(ins.INSTR, NOP);
  set(ins.CLK, 1);
  set(ins.CLK, 0);
  set(ins.RST, 0);
  if (run.settleFailure) return unsettled(-1);

  const ref = new MiniBeta(rom, inputs);
  /** Who last wrote each register in the reference run: for "R0 got its value on cycle 3 from …". */
  const lastWrite: ({ n: number; text: string; value: number } | undefined)[] = [];
  let inPtr = 0;
  const pcText = (v: Val) => (v === "X" ? "X (no value)" : String(v));
  const blame = (r: number) => {
    if (r === ZERO) return `${reg(r)} always reads 0.`;
    const w = lastWrite[r];
    return w ? `${reg(r)} got its value on cycle ${w.n} from ${w.text}: it should hold ${w.value} by now. Check that instruction first.` : `${reg(r)} hasn't been written yet, so it should still be 0.`;
  };

  for (let n = 1; n <= maxCycles; n++) {
    if (comparePc && (ref.halted || ref.pc >= rom.length)) break;
    const pc = read(outs.PC, 8);
    if (pc === "X") return fail(run.cycles.length - 1, `Your PC output reads X (no value) on cycle ${n}. Wire PC to the output of your program counter register.`);
    if (comparePc && pc !== ref.pc) {
      // only possible before the first instruction: later cycles check the next PC as they go
      return fail(-1, `After reset, PC should be ${ref.pc} but your CPU shows ${pc}.`, "RST is high for the first cycle: use it to clear your program counter.");
    }
    if (!comparePc && pc >= rom.length) break;
    const word = rom[pc] ?? 0;
    const text = friendly(word, pc);
    const input = inputs[inPtr];
    set(ins.INSTR, word);
    set(ins.IN, input ?? 0);
    const outen = read(outs.OUTEN, 1);
    const out = read(outs.OUT, 8);
    const inrd = outs.INRD ? read(outs.INRD, 1) : 0;

    const readRegisters = () => opts.registers?.map(key => {
      const q = e.value(e.nodeByKey.get(key)?.outs[0] ?? -1, 8);
      return q.u ? "X" as const : q.v;
    });
    const registers = readRegisters();
    const aVal = ref.regs[decode(word).ra] ?? 0;
    const step = ref.step();
    const want = { pc: step.pc, ...(step.out !== undefined ? { out: step.out } : {}), inrd: step.mem?.kind === "read" && step.mem.addr === IN_ADDR, nextPc: ref.pc };
    if (step.wrote) lastWrite[step.wrote.reg] = { n, text, value: step.wrote.value };

    set(ins.CLK, 1);
    const nextPc = read(outs.PC, 8);
    set(ins.CLK, 0);
    const cyc: CpuCycle = { n, pc, word, text, ...(input !== undefined ? { input } : {}), outen, out, inrd, nextPc, want, ok: true };
    if (registers) {
      cyc.registers = registers;
      cyc.write = step.wrote;
    }
    if (run.cycles.length < keep) run.cycles.push(cyc);
    const at = run.cycles.indexOf(cyc);
    if (outen === 1 && out !== "X") run.got.push(out);
    if (inrd === 1) inPtr++;
    if (run.settleFailure) return unsettled(at, `Cycle ${n} (${text}). `);

    const where = `On cycle ${n} (${text} at address ${pc})`;
    if (outen === "X") return fail(at, `${where}, OUTEN reads X. Wire OUTEN to the line that says "this instruction writes an output".`);
    if (inrd === "X") return fail(at, `${where}, INRD reads X. Wire INRD to the line that says "this instruction reads an input".`);

    if (comparePc) {
      const { op, ra, rc } = decode(word);
      // outputs first: they are what the player sees
      if (want.out !== undefined && outen !== 1) return fail(at, `${where}, your CPU should write ${want.out} to the output, but OUTEN stayed 0.`, op.name === "ST" ? "OUT is a store to address 255: OUTEN = (this is ST) AND (the address is 255)." : undefined);
      if (want.out === undefined && outen === 1) return fail(at, `${where}, your CPU wrote ${pcText(out)} to the output, but this instruction isn't an output. OUTEN should be 0.`, op.name === "ST" ? `This ST goes to address ${step.mem?.addr}, not 255, so it belongs in memory.` : "Only a store to address 255 (OUT) should raise OUTEN.");
      if (want.out !== undefined && out !== want.out) return fail(at, `${where}, OUT should be ${want.out} but your CPU shows ${pcText(out)}.`, out === "X" ? "OUT has no value: wire it to the register you're storing." : blame(rc));
      if (outs.INRD && want.inrd !== (inrd === 1)) return fail(at, want.inrd ? `${where}, INRD should be 1 (this reads an input) but your CPU shows 0.` : `${where}, INRD should be 0 but your CPU shows 1: it would swallow an input.`, "INRD = (this is LD) AND (the address is 254).");
      if (nextPc !== want.nextPc) {
        const to = pcText(nextPc);
        let message: string;
        let cause: string | undefined;
        if (op.name === "BEQ" || op.name === "BNE") {
          const zero = aVal === 0;
          const taken = op.name === "BEQ" ? zero : !zero;
          message = `${where}, ${reg(ra)} is ${aVal}${zero ? "" : " (not 0)"}, so the branch should ${taken ? `jump to ${want.nextPc}` : `not jump: PC should go on to ${want.nextPc}`}, but your PC went to ${to}.`;
          cause = ra === ZERO ? "R3 is always 0." : blame(ra);
        } else if (op.name === "JMP") {
          message = `${where}, PC should jump to the address in ${reg(ra)} (${want.nextPc}), but your PC went to ${to}.`;
          cause = blame(ra);
        } else if (nextPc === pc) message = `${where}, PC didn't advance: it stayed at ${pc}. It should go on to ${want.nextPc}.`;
        else message = `${where}, PC should go on to ${want.nextPc}, but your CPU went to ${to}.`;
        return fail(at, message, cause ?? (nextPc === pc ? "Every clock edge, PC should load PC + 1 (unless a branch is taken)." : undefined));
      }
      // When the machine exposes its registers, catch bad writes at the
      // edge itself, even if the value never reaches a branch or output.
      if (registers) {
        const after = readRegisters()!;
        const r = after.findIndex((actual,i) => actual !== ref.regs[i]);
        if (r >= 0) {
          cyc.mismatch = {reg:r, expected:ref.regs[r]!, actual:after[r]!};
          return fail(at, `${where}, R${r} should hold ${ref.regs[r]} but holds ${after[r]}.`, step.wrote?.reg === r ? "Check the write data and enable at the register." : "This register should have kept its value. Check its enable.");
        }
      }
      if (step.halted) break;
    } else if (nextPc === pc && isSelfBranch(word, pc)) break;
  }

  if (comparePc && !ref.halted && ref.pc < rom.length) return fail(run.cycles.length - 1, `The program didn't finish within ${maxCycles} instructions.`);
  const same = run.got.length === expect.length && run.got.every((v, i) => v === expect[i]);
  if (!same) {
    const i = run.got.findIndex((v, k) => v !== expect[k]);
    return fail(run.cycles.length - 1, i >= 0 && i < expect.length ? `Output #${i + 1} should be ${expect[i]} but your CPU wrote ${run.got[i]}.` : run.got.length < expect.length ? `Your CPU wrote ${run.got.length} outputs; the program writes ${expect.length}.` : `Your CPU wrote more outputs than the program does.`);
  }
  run.pass = true;
  return run;
}

/** Every program × every input queue of a spec. `fast` stops at the first failing run. */
export function runSpec(project: Project, spec: CpuSpec, opts: HarnessOptions & { fast?: boolean } = {}): CpuRun[] {
  const runs: CpuRun[] = [];
  for (const p of spec.programs) {
    const rom = words(p.src);
    for (const t of p.tests.length ? p.tests : [[]]) {
      const r = runCpu(project, rom, t, p.name, opts);
      runs.push(r);
      if (opts.fast && !r.pass) return runs;
    }
  }
  return runs;
}

/** One line for a run's failure: message plus cause. */
export const failureText = (r: CpuRun) => (r.failure ? `${r.failure.message}${r.failure.cause ? ` ${r.failure.cause}` : ""}` : "");

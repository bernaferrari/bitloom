/**
 * Pure logic behind the "Building the Beta" and "Pipelining the Beta" topics:
 *  - a single-cycle Beta datapath driven by an explicit control word (the learner is the control unit),
 *  - a 5-stage pipeline scheduler (no interlocks / interlocks / chosen bypass paths),
 *  - hazard detection, NOP counting, legal reordering and branch-slot policies.
 * Everything here is deterministic and unit-tested in datapath.test.ts.
 */
import { decode, disassemble, encodeOp, encodeOpc, OP_BY_NAME, regName } from "../../beta/isa";

/* ======================================================================
 *                       SINGLE-CYCLE BETA DATAPATH
 * ====================================================================== */

export const ALUFNS = ["ADD", "SUB", "AND", "OR", "XOR", "CMPLT"] as const;
export type AluFn = (typeof ALUFNS)[number];

/** One control word: what the control unit tells the datapath for one instruction. */
export interface Ctl {
  pcsel: number; // 0 PC+4 · 1 Z?BR:PC+4 · 2 JT · 3 ILLOP · 4 XADR
  ra2sel: number; // 0 Rb · 1 Rc
  asel: number; // 0 RD1 · 1 branch target
  bsel: number; // 0 RD2 · 1 SXT(C)
  alufn: AluFn;
  wdsel: number; // 0 PC+4 · 1 ALU · 2 MEM
  werf: number;
  wasel: number; // 0 Rc · 1 XP
  mwr: number;
}
export type Sig = keyof Ctl;

/** Display / table order of the control signals. */
export const SIGS: Sig[] = ["alufn", "asel", "bsel", "ra2sel", "wdsel", "werf", "wasel", "mwr", "pcsel"];
export const SIG_NAME: Record<Sig, string> = {
  pcsel: "PCSEL",
  ra2sel: "RA2SEL",
  asel: "ASEL",
  bsel: "BSEL",
  alufn: "ALUFN",
  wdsel: "WDSEL",
  werf: "WERF",
  wasel: "WASEL",
  mwr: "MWR",
};
export const SIG_OPTS: { [K in Sig]: readonly Ctl[K][] } = {
  pcsel: [0, 1, 2, 3, 4],
  ra2sel: [0, 1],
  asel: [0, 1],
  bsel: [0, 1],
  alufn: ALUFNS,
  wdsel: [0, 1, 2],
  werf: [0, 1],
  wasel: [0, 1],
  mwr: [0, 1],
};
const OPT_LABEL: Partial<Record<Sig, string[]>> = {
  pcsel: ["PC+4", "Z?BR", "JT", "ILLOP", "XADR"],
  ra2sel: ["Rb", "Rc"],
  asel: ["RD1", "BR"],
  bsel: ["RD2", "C"],
  wdsel: ["PC+4", "ALU", "MEM"],
  wasel: ["Rc", "XP"],
};
export function optLabel(s: Sig, v: Ctl[Sig]): string {
  if (s === "alufn") return String(v);
  return OPT_LABEL[s]?.[v as number] ?? String(v);
}

export const ZERO_CTL: Ctl = { pcsel: 0, ra2sel: 0, asel: 0, bsel: 0, alufn: "ADD", wdsel: 0, werf: 0, wasel: 0, mwr: 0 };
export const fill = (p: Partial<Ctl>): Ctl => ({ ...ZERO_CTL, ...p });

export function cycleSig(c: Ctl, s: Sig): Ctl {
  const opts = SIG_OPTS[s] as readonly (string | number)[];
  const i = opts.indexOf(c[s]);
  return { ...c, [s]: opts[(i + 1) % opts.length] } as Ctl;
}

export const ILLOP_ADDR = 4;
export const XADR_ADDR = 8;
export const XP = 30;

export function aluOp(fn: AluFn, a: number, b: number): number {
  switch (fn) {
    case "ADD":
      return (a + b) | 0;
    case "SUB":
      return (a - b) | 0;
    case "AND":
      return a & b;
    case "OR":
      return a | b;
    case "XOR":
      return a ^ b;
    case "CMPLT":
      return (a | 0) < (b | 0) ? 1 : 0;
  }
}

const isAlu = (n: string): n is AluFn => (ALUFNS as readonly string[]).includes(n);

/**
 * The reference control ROM row for an instruction (or "ILLOP" / "IRQ" for traps).
 * Signals that are absent are don't-cares.
 */
export function refFor(name: string): Partial<Ctl> {
  const trap = { wasel: 1, wdsel: 0, werf: 1, mwr: 0 };
  if (name === "ILLOP") return { ...trap, pcsel: 3 };
  if (name === "IRQ") return { ...trap, pcsel: 4 };
  const op = OP_BY_NAME.get(name);
  if (!op) throw new Error(`Unknown instruction ${name}`);
  const plain = { werf: 1, wasel: 0, mwr: 0, pcsel: 0 };
  switch (op.format) {
    case "op":
      if (!isAlu(name)) throw new Error(`No ALUFN for ${name}`);
      return { ...plain, alufn: name, asel: 0, bsel: 0, ra2sel: 0, wdsel: 1 };
    case "opc": {
      const base = name.slice(0, -1);
      if (!isAlu(base)) throw new Error(`No ALUFN for ${name}`);
      return { ...plain, alufn: base, asel: 0, bsel: 1, wdsel: 1 };
    }
    case "ld":
      return { ...plain, alufn: "ADD", asel: 0, bsel: 1, wdsel: 2 };
    case "st":
      return { alufn: "ADD", asel: 0, bsel: 1, ra2sel: 1, werf: 0, mwr: 1, pcsel: 0 };
    case "br":
      if (name !== "BEQ") throw new Error("Only BEQ is wired in this datapath");
      return { pcsel: 1, wdsel: 0, werf: 1, wasel: 0, mwr: 0 };
    case "jmp":
      return { pcsel: 2, wdsel: 0, werf: 1, wasel: 0, mwr: 0 };
    case "ldr":
      throw new Error("LDR is not used here");
  }
}

/** Care-signals where the learner's control word differs from the reference. */
export function mismatches(ctl: Ctl, ref: Partial<Ctl>): Sig[] {
  return SIGS.filter((s) => ref[s] !== undefined && ref[s] !== ctl[s]);
}

export interface Machine {
  pc: number;
  regs: number[];
  mem: Record<number, number>;
}
export function machine(pc: number, regs: Record<number, number> = {}, mem: Record<number, number> = {}): Machine {
  const r = Array<number>(32).fill(0);
  for (const [k, v] of Object.entries(regs)) r[Number(k)] = v;
  r[31] = 0;
  return { pc, regs: r, mem: { ...mem } };
}

/** Every value on every wire during one clock cycle. */
export interface Trace {
  pc: number;
  pc4: number;
  word: number;
  ra: number;
  rb: number;
  rc: number;
  ra2: number;
  wa: number;
  rd1: number;
  rd2: number;
  c: number;
  br: number;
  jt: number;
  z: number;
  a: number;
  b: number;
  alu: number;
  memRd: number;
  wd: number;
  pcNext: number;
  wrote: { reg: number; v: number } | null;
  stored: { adr: number; v: number } | null;
}

/** Execute one instruction word on the single-cycle Beta using the given control word. */
export function step(m: Machine, word: number, ctl: Ctl): { next: Machine; tr: Trace } {
  const d = decode(word);
  const rd = (r: number) => (r === 31 ? 0 : m.regs[r] | 0);
  const pc4 = (m.pc + 4) | 0;
  const c = d.lit;
  const br = (pc4 + 4 * c) | 0;
  const ra2 = ctl.ra2sel ? d.rc : d.rb;
  const rd1 = rd(d.ra);
  const rd2 = rd(ra2);
  const z = rd1 === 0 ? 1 : 0;
  const a = ctl.asel ? br : rd1;
  const b = ctl.bsel ? c : rd2;
  const alu = aluOp(ctl.alufn, a, b);
  const adr = alu & ~3;
  const memRd = m.mem[adr] ?? 0;
  const jt = rd1 & ~3;
  const wd = ctl.wdsel === 0 ? pc4 : ctl.wdsel === 1 ? alu : memRd;
  const wa = ctl.wasel ? XP : d.rc;
  const pcNext = [pc4, z ? br : pc4, jt, ILLOP_ADDR, XADR_ADDR][ctl.pcsel] ?? pc4;
  const regs = m.regs.slice();
  const mem = { ...m.mem };
  let wrote: Trace["wrote"] = null;
  let stored: Trace["stored"] = null;
  if (ctl.werf && wa !== 31) {
    regs[wa] = wd;
    wrote = { reg: wa, v: wd };
  }
  if (ctl.mwr) {
    mem[adr] = rd2;
    stored = { adr, v: rd2 };
  }
  return {
    next: { pc: pcNext, regs, mem },
    tr: { pc: m.pc, pc4, word, ra: d.ra, rb: d.rb, rc: d.rc, ra2, wa, rd1, rd2, c, br, jt, z, a, b, alu, memRd, wd, pcNext, wrote, stored },
  };
}

export interface Effect {
  kind: "reg" | "mem" | "pc";
  at: number;
  v: number;
}
export function effectsOf(tr: Trace): Effect[] {
  const out: Effect[] = [];
  if (tr.wrote) out.push({ kind: "reg", at: tr.wrote.reg, v: tr.wrote.v });
  if (tr.stored) out.push({ kind: "mem", at: tr.stored.adr, v: tr.stored.v });
  out.push({ kind: "pc", at: 0, v: tr.pcNext });
  return out;
}
export const sameEffects = (a: Effect[], b: Effect[]) => a.length === b.length && a.every((e, i) => e.kind === b[i].kind && e.at === b[i].at && e.v === b[i].v);
export const effectText = (e: Effect) => (e.kind === "reg" ? `${regName(e.at)} ← ${e.v}` : e.kind === "mem" ? `Mem[${e.at}] ← ${e.v}` : `PC ← ${e.v}`);

/** Disassemble with branch targets printed as plain decimal addresses (or labels). */
export function show(word: number, pc: number, labels?: Map<number, string>): string {
  const d = decode(word);
  if (d.op?.format === "br" && !labels) {
    const target = (pc + 4 + 4 * d.lit) >>> 0;
    return disassemble(word, pc, new Map([[target, String(target)]]));
  }
  return disassemble(word, pc, labels);
}

/* ---------- Fixtures shared by the widgets and the tests ---------- */

const opc = (n: string) => OP_BY_NAME.get(n)!.opcode;

/** Starting point for every single-instruction round: R1=5, R2=7, R3=0, R6=40, Mem[8]=42, PC=16. */
export const PC0 = 16;
export const START = () => machine(PC0, { 1: 5, 2: 7, 3: 0, 6: 40 }, { 8: 42 });

export const WORDS = {
  ADD: encodeOp(opc("ADD"), 3, 1, 2), // ADD(R1, R2, R3)
  ADDC: encodeOpc(opc("ADDC"), 4, 1, 10), // ADDC(R1, 10, R4)
  SUBC: encodeOpc(opc("SUBC"), 4, 2, 3), // SUBC(R2, 3, R4)
  LD: encodeOpc(opc("LD"), 5, 1, 3), // LD(R1, 3, R5)  → Mem[8]
  ST: encodeOpc(opc("ST"), 2, 1, 3), // ST(R2, 3, R1)  → Mem[8] ← R2
  BEQ: encodeOpc(opc("BEQ"), 31, 3, 2), // BEQ(R3, 28, R31) (taken: R3 = 0)
  JMP: encodeOpc(opc("JMP"), 28, 6, 0), // JMP(R6, LP)
  BAD: ((0x01 << 26) | (5 << 21) | (1 << 16)) >>> 0, // opcode 000001: no such instruction
} as const;

export interface Round {
  key: string;
  word: number;
  ref: Partial<Ctl>;
  irq?: boolean;
}
export const CONTROL_ROUNDS: Round[] = (["ADD", "SUBC", "LD", "ST", "BEQ", "JMP"] as const).map((k) => ({ key: k, word: WORDS[k], ref: refFor(k) }));
export const TRAP_ROUNDS: Round[] = [
  { key: "ILLOP", word: WORDS.BAD, ref: refFor("ILLOP") },
  { key: "IRQ", word: WORDS.ADD, ref: refFor("IRQ"), irq: true },
];

/** Run one round with a control word: what happens vs. what should happen. */
export function judge(round: Round, ctl: Ctl) {
  const m = START();
  const mine = step(m, round.word, ctl);
  const want = step(m, round.word, fill(round.ref));
  const got = effectsOf(mine.tr);
  const exp = effectsOf(want.tr);
  const same = sameEffects(got, exp);
  const wrong = mismatches(ctl, round.ref);
  /** `lucky`: the effects match this time, but a care-signal is wrong and would break other cases. */
  return { tr: mine.tr, got, exp, same, ok: same && wrong.length === 0, lucky: same && wrong.length > 0, wrong };
}

/* ---------- Wires: which ones a control word actually uses ---------- */

export type WireId =
  | "pcin"
  | "pcout"
  | "pcadd"
  | "pc4top"
  | "pc4br"
  | "pc4wd"
  | "illop"
  | "xadr"
  | "jt"
  | "br"
  | "brA"
  | "ins"
  | "fC"
  | "fRa"
  | "fRb"
  | "fRc2"
  | "fRcW"
  | "xp"
  | "ra2"
  | "wa"
  | "op"
  | "rd1"
  | "zin"
  | "sxt"
  | "sxtbr"
  | "rd2"
  | "rd2m"
  | "aIn"
  | "bIn"
  | "aluWd"
  | "aluAdr"
  | "mem"
  | "wd";

export function activeWires(c: Ctl): Set<WireId> {
  const s = new Set<WireId>(["pcin", "pcout", "pcadd", "ins", "op"]);
  const memRead = !!c.werf && c.wdsel === 2;
  const aluUsed = (!!c.werf && c.wdsel === 1) || !!c.mwr || memRead;
  const brUsed = c.pcsel === 1 || (aluUsed && c.asel === 1);
  const rd2Used = (aluUsed && c.bsel === 0) || !!c.mwr;
  const rd1Used = (aluUsed && c.asel === 0) || c.pcsel === 1 || c.pcsel === 2;
  const add = (...w: WireId[]) => w.forEach((x) => s.add(x));
  if (c.pcsel === 0 || c.pcsel === 1) add("pc4top");
  if (c.pcsel === 1) add("br", "zin");
  if (c.pcsel === 2) add("jt");
  if (c.pcsel === 3) add("illop");
  if (c.pcsel === 4) add("xadr");
  if (brUsed) add("pc4br", "sxtbr", "fC");
  if (aluUsed && c.asel === 1) add("brA");
  if (aluUsed && c.bsel === 1) add("sxt", "fC");
  if (rd1Used) add("fRa");
  if (aluUsed && c.asel === 0) add("rd1");
  if (rd2Used) add("ra2", c.ra2sel ? "fRc2" : "fRb");
  if (aluUsed && c.bsel === 0) add("rd2");
  if (c.mwr) add("rd2m");
  if (aluUsed) add("aIn", "bIn");
  if (c.werf && c.wdsel === 1) add("aluWd");
  if (c.mwr || memRead) add("aluAdr");
  if (memRead) add("mem");
  if (c.werf && c.wdsel === 0) add("pc4wd");
  if (c.werf) add("wa", "wd", c.wasel ? "xp" : "fRcW");
  return s;
}

/* ---------- The control-ROM program: add up three numbers ---------- */

export const ROM_ROWS = ["ADDC", "ADD", "LD", "ST", "BEQ"] as const;
export type RomRow = (typeof ROM_ROWS)[number];
export type RomTable = Record<RomRow, Ctl>;

export const emptyTable = (): RomTable => ({ ADDC: { ...ZERO_CTL }, ADD: { ...ZERO_CTL }, LD: { ...ZERO_CTL }, ST: { ...ZERO_CTL }, BEQ: { ...ZERO_CTL } });
export const refTable = (): RomTable => ({ ADDC: fill(refFor("ADDC")), ADD: fill(refFor("ADD")), LD: fill(refFor("LD")), ST: fill(refFor("ST")), BEQ: fill(refFor("BEQ")) });

export const SUM_PROGRAM: number[] = [
  encodeOpc(opc("ADDC"), 1, 31, 0), //  0: i = 0
  encodeOpc(opc("ADDC"), 2, 31, 0), //  4: sum = 0
  encodeOpc(opc("ADDC"), 3, 31, 3), //  8: count = 3
  encodeOpc(opc("LD"), 4, 1, 64), // 12: loop: R4 ← Mem[64 + i]
  encodeOp(opc("ADD"), 2, 2, 4), // 16: sum += R4
  encodeOpc(opc("ADDC"), 1, 1, 4), // 20: i += 4
  encodeOpc(opc("ADDC"), 3, 3, -1), // 24: count -= 1
  encodeOpc(opc("BEQ"), 31, 3, 1), // 28: if count == 0 → done
  encodeOpc(opc("BEQ"), 31, 31, -6), // 32: always → loop
  encodeOpc(opc("ST"), 2, 31, 96), // 36: done: Mem[96] ← sum
  0, // 40: HALT
];
export const SUM_LABELS = new Map<number, string>([
  [12, "loop"],
  [36, "done"],
]);
export const SUM_DATA = { 64: 6, 68: 11, 72: 25 };
export const SUM_ANSWER = 42;
export const SUM_START = () => machine(0, {}, SUM_DATA);

export interface ProgStep {
  m: Machine;
  tr: Trace;
  row: RomRow | null;
}
export interface ProgRun {
  steps: ProgStep[];
  final: Machine;
  reason: "halt" | "timeout" | "offend";
  ok: boolean;
}

/** Run SUM_PROGRAM cycle by cycle with a learner-filled control ROM. */
export function runProgram(table: RomTable, words = SUM_PROGRAM, m0 = SUM_START(), maxCycles = 80): ProgRun {
  const steps: ProgStep[] = [];
  let m = m0;
  let reason: ProgRun["reason"] = "timeout";
  for (let k = 0; k < maxCycles; k++) {
    const idx = m.pc >>> 2;
    if (m.pc < 0 || (m.pc & 3) !== 0 || idx >= words.length) {
      reason = "offend";
      break;
    }
    const word = words[idx];
    if (word === 0) {
      reason = "halt";
      break;
    }
    const name = decode(word).op?.name;
    const row = (ROM_ROWS as readonly string[]).includes(name ?? "") ? (name as RomRow) : null;
    const ctl = row ? table[row] : fill(refFor("ILLOP"));
    const { next, tr } = step(m, word, ctl);
    steps.push({ m, tr, row });
    m = next;
  }
  const ok = reason === "halt" && m.regs[2] === SUM_ANSWER && m.mem[96] === SUM_ANSWER;
  return { steps, final: m, reason, ok };
}

/* ======================================================================
 *                        5-STAGE PIPELINED BETA
 * ====================================================================== */

export const STAGES = ["IF", "RF", "ALU", "MEM", "WB"] as const;
export type Stage = (typeof STAGES)[number];
export type PKind = "alu" | "ld" | "st" | "br" | "nop";

export interface PArg {
  s: string;
  /** Index into `src` if this argument is a register that is read. */
  src?: number;
}
export interface PI {
  t: string;
  op: string;
  args: PArg[];
  kind: PKind;
  dst: number | null;
  src: number[];
}

const R = (n: number) => regName(n);
const mk = (op: string, args: PArg[], kind: PKind, dst: number | null, src: number[]): PI => ({
  t: `${op}(${args.map((a) => a.s).join(", ")})`,
  op,
  args,
  kind,
  dst: dst === 31 ? null : dst,
  src,
});
export const opI = (op: string, ra: number, rb: number, rc: number) => mk(op, [{ s: R(ra), src: 0 }, { s: R(rb), src: 1 }, { s: R(rc) }], "alu", rc, [ra, rb]);
export const opcI = (op: string, ra: number, lit: number, rc: number) => mk(op, [{ s: R(ra), src: 0 }, { s: String(lit) }, { s: R(rc) }], "alu", rc, [ra]);
export const ldI = (ra: number, lit: number, rc: number) => mk("LD", [{ s: R(ra), src: 0 }, { s: String(lit) }, { s: R(rc) }], "ld", rc, [ra]);
export const stI = (rc: number, lit: number, ra: number) => mk("ST", [{ s: R(rc), src: 0 }, { s: String(lit) }, { s: R(ra), src: 1 }], "st", null, [rc, ra]);
export const brI = (op: string, ra: number, label: string) => mk(op, [{ s: R(ra), src: 0 }, { s: label }, { s: "R31" }], "br", null, [ra]);
export const NOP: PI = { t: "NOP()", op: "NOP", args: [], kind: "nop", dst: null, src: [] };

export interface Dep {
  /** consumer index */
  i: number;
  /** which source operand of the consumer */
  k: number;
  reg: number;
  /** producer index (most recent earlier writer) */
  p: number;
}
export const depKey = (d: { i: number; k: number }) => `${d.i}:${d.k}`;

/** Read-after-write dependencies: each source register paired with its most recent earlier writer. */
export function deps(prog: PI[]): Dep[] {
  const out: Dep[] = [];
  prog.forEach((ins, i) =>
    ins.src.forEach((reg, k) => {
      if (reg === 31) return;
      for (let p = i - 1; p >= 0; p--)
        if (prog[p].dst === reg) {
          out.push({ i, k, reg, p });
          return;
        }
    }),
  );
  return out;
}

/**
 * Without interlocks or bypasses, instruction i reads registers in RF at cycle i+2 and its producer p writes them
 * at the end of WB (cycle p+5). The read is stale unless i − p ≥ 4.
 */
export const nopHazards = (prog: PI[]) => deps(prog).filter((d) => d.i - d.p < 4);

/** Fewest NOPs software must insert so that nopHazards() is empty (greedy, latest placement is optimal). */
export function minNops(prog: PI[]): number {
  const pos: number[] = [];
  let shift = 0;
  const ds = deps(prog);
  prog.forEach((_, i) => {
    let need = 0;
    for (const d of ds) if (d.i === i) need = Math.max(need, 4 - (i + shift - pos[d.p]));
    shift += need;
    pos[i] = i + shift;
  });
  return shift;
}

export type BypassPath = "RF" | "ALU" | "MEM" | "WB";
export const PATHS: BypassPath[] = ["RF", "ALU", "MEM", "WB"];
const OFF: Record<BypassPath, number> = { ALU: 1, MEM: 2, WB: 3, RF: 4 };
const pathAt = (off: number): BypassPath => (off >= 4 ? "RF" : off === 3 ? "WB" : off === 2 ? "MEM" : "ALU");

export type Policy = { mode: "none" } | { mode: "full" } | { mode: "pick"; pick: Record<string, BypassPath> };

export interface DepUse {
  dep: Dep;
  /** where the producer actually is when the consumer leaves RF */
  path: BypassPath;
  chosen: BypassPath;
  ok: boolean;
  /** LD data does not exist yet in the ALU stage */
  addrNotData: boolean;
}
export interface Sched {
  /** cycle in which each instruction finally reads its operands (last RF cycle) */
  rf: number[];
  /** cycle in which each instruction enters RF */
  rfStart: number[];
  stalls: number;
  cycles: number;
  uses: DepUse[];
}

/**
 * Interlocked pipeline: an instruction waits in RF until each operand can be delivered by its path.
 * LD data appears in the MEM stage (so even with bypassing, a load-use pair costs one stall).
 */
export function schedule(prog: PI[], policy: Policy): Sched {
  const ds = deps(prog);
  const rf: number[] = [];
  const rfStart: number[] = [];
  const uses: DepUse[] = [];
  let stalls = 0;
  prog.forEach((_, i) => {
    const start = i === 0 ? 2 : rf[i - 1] + 1;
    let r = start;
    const mine = ds.filter((d) => d.i === i);
    const chosenOf = (d: Dep): BypassPath => (policy.mode === "pick" ? (policy.pick[depKey(d)] ?? "RF") : "RF");
    for (const d of mine) {
      const rp = rf[d.p];
      const ld = prog[d.p].kind === "ld";
      let need: number;
      if (policy.mode === "none") need = rp + 4;
      else if (policy.mode === "full") need = rp + (ld ? 2 : 1);
      else {
        const c = chosenOf(d);
        need = rp + (c === "ALU" && ld ? 2 : OFF[c]);
      }
      r = Math.max(r, need);
    }
    rf[i] = r;
    rfStart[i] = start;
    stalls += r - start;
    for (const d of mine) {
      const actual = pathAt(r - rf[d.p]);
      const chosen = policy.mode === "full" ? actual : chosenOf(d);
      const addrNotData = prog[d.p].kind === "ld" && chosen === "ALU";
      uses.push({ dep: d, path: actual, chosen, ok: chosen === actual && !addrNotData, addrNotData });
    }
  });
  const cycles = prog.length ? rf[prog.length - 1] + 3 : 0;
  return { rf, rfStart, stalls, cycles, uses };
}

/** Cycles per instruction ignoring the 4-cycle fill/drain, counting only real (non-NOP) instructions. */
export const cpiOf = (cycles: number, real: number) => (real ? (cycles - 4) / real : 0);

/* ---------- Programs for the pipeline challenges ---------- */

export const FILL_PROG: PI[] = [opI("ADD", 1, 2, 3), opI("SUB", 4, 5, 6), opI("AND", 7, 8, 9), opI("OR", 1, 4, 10), opI("XOR", 2, 5, 11)];

export const HAZARD_PROG: PI[] = [opI("ADD", 1, 2, 3), opI("SUB", 3, 4, 5), opcI("XORC", 1, 7, 7), opI("AND", 5, 1, 8)];

export const BYPASS_PROG: PI[] = [opI("ADD", 1, 2, 3), opI("SUB", 3, 4, 5), opI("AND", 3, 5, 6), opI("OR", 3, 7, 8), opI("XOR", 6, 8, 9)];

export const LOADUSE_PROG: PI[] = [ldI(1, 0, 2), opI("ADD", 2, 3, 4), ldI(1, 4, 5), opI("SUB", 5, 6, 7), opcI("ADDC", 8, 1, 8), stI(4, 8, 1)];

/** Can two adjacent instructions trade places without changing what the program computes? */
export function canSwap(a: PI, b: PI): { ok: true } | { ok: false; why: "raw" | "war" | "waw" | "mem"; reg?: number } {
  if (a.dst !== null && b.src.includes(a.dst)) return { ok: false, why: "raw", reg: a.dst };
  if (b.dst !== null && a.src.includes(b.dst)) return { ok: false, why: "war", reg: b.dst };
  if (a.dst !== null && a.dst === b.dst) return { ok: false, why: "waw", reg: a.dst };
  const mem = (x: PI) => x.kind === "ld" || x.kind === "st";
  if (mem(a) && mem(b) && (a.kind === "st" || b.kind === "st")) return { ok: false, why: "mem" };
  return { ok: true };
}

/* ---------- Branches: annul vs. delay slot ---------- */

export type LoopId = "A" | "B" | "C" | "D" | "E";
export const LOOP: Record<LoopId, PI> = {
  A: opcI("ADDC", 1, 1, 1), // i = i + 1
  B: opI("ADD", 2, 1, 2), // sum = sum + i
  C: opcI("CMPLTC", 1, 4, 3), // R3 = i < 4
  D: brI("BNE", 3, "loop"), // repeat while R3 ≠ 0
  E: stI(2, 0, 31), // after the loop: store the sum
};
export type SlotPick = "A" | "B" | "C" | null;
export interface BranchSetup {
  mode: "annul" | "delay";
  slot: SlotPick;
}
export interface LoopRow {
  id: LoopId | "NOP";
  ins: PI;
  wasted: boolean;
  annulled: boolean;
  slot: boolean;
}
export interface LoopRun {
  rows: LoopRow[];
  r1: number;
  r2: number;
  iterations: number;
  wasted: number;
  cycles: number;
  correct: boolean;
}
export const LOOP_ANSWER = { r1: 4, r2: 10 };

export function runLoop({ mode, slot }: BranchSetup): LoopRun {
  const body = (["A", "B", "C"] as const).filter((x) => !(mode === "delay" && slot === x));
  const r = { 1: 0, 2: 0, 3: 0 };
  const exec = (id: LoopId) => {
    if (id === "A") r[1] = r[1] + 1;
    if (id === "B") r[2] = r[2] + r[1];
    if (id === "C") r[3] = r[1] < 4 ? 1 : 0;
  };
  const rows: LoopRow[] = [];
  const row = (id: LoopId, extra: Partial<LoopRow> = {}): LoopRow => ({ id, ins: LOOP[id], wasted: false, annulled: false, slot: false, ...extra });
  let iterations = 0;
  for (;;) {
    iterations++;
    for (const id of body) {
      exec(id);
      rows.push(row(id));
    }
    const taken = r[3] !== 0; // BNE reads R3 now
    rows.push(row("D"));
    if (mode === "delay") {
      if (slot) {
        exec(slot);
        rows.push(row(slot, { slot: true }));
      } else rows.push({ id: "NOP", ins: NOP, wasted: true, annulled: false, slot: true });
    } else if (taken) rows.push(row("E", { annulled: true, wasted: true, ins: { ...NOP, t: LOOP.E.t } }));
    if (!taken || iterations >= 12) break;
  }
  rows.push(row("E"));
  const cycles = schedule(
    rows.map((x) => x.ins),
    { mode: "full" },
  ).cycles;
  return {
    rows,
    r1: r[1],
    r2: r[2],
    iterations,
    wasted: rows.filter((x) => x.wasted).length,
    cycles,
    correct: r[1] === LOOP_ANSWER.r1 && r[2] === LOOP_ANSWER.r2,
  };
}

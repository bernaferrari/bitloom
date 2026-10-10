import type { Level, SeqStep } from "./levels";
import type { CpuProgram } from "../cpu8/harness";
import { PUZZLES } from "../cpu8/puzzles";

/**
 * Chapter 6 — Your own CPU. Four parts (control, ALU, registers, program counter), then a datapath
 * that grows one idea at a time until it runs every program from the programming chapter.
 * The datapath levels are judged by the CPU harness (src/cpu8/harness.ts): your circuit runs real
 * programs, cycle by cycle, next to the reference Mini-Beta.
 */

type Ins = Record<string, number>;

/* ---------- Decode: the control table ---------- */

/** Control lines per opcode, in output order. Don't-cares are 0. */
export interface Control {
  ALUFN: number;
  BSEL: number;
  RA2SEL: number;
  WDSEL: number;
  WERF: number;
  MWR: number;
  BEQ: number;
  BNE: number;
  JMP: number;
}

/** ALU function codes: the first eight match the OP opcodes, SHR is 8. */
export const ALUFN = { ADD: 0, SUB: 1, AND: 2, OR: 3, XOR: 4, CMPEQ: 5, CMPLT: 6, SHL: 7, SHR: 8 } as const;

export function control(op: number): Control {
  const c: Control = { ALUFN: 0, BSEL: 0, RA2SEL: 0, WDSEL: 0, WERF: 1, MWR: 0, BEQ: 0, BNE: 0, JMP: 0 };
  if (op < 8) c.ALUFN = op;
  else if (op === 0xf) c.ALUFN = ALUFN.SHR;
  else if (op === 0x9) c.ALUFN = ALUFN.AND;
  if (op >= 8 && op <= 0xb) c.BSEL = 1;
  if (op === 0xa) c.WDSEL = 2;
  if (op === 0xb) Object.assign(c, { RA2SEL: 1, WERF: 0, MWR: 1 });
  if (op >= 0xc && op <= 0xe) c.WDSEL = 1;
  if (op === 0xc) c.BEQ = 1;
  if (op === 0xd) c.BNE = 1;
  if (op === 0xe) c.JMP = 1;
  return c;
}

const CONTROL_OUTS: (keyof Control)[] = ["ALUFN", "BSEL", "RA2SEL", "WDSEL", "WERF", "MWR", "BEQ", "BNE", "JMP"];

/* ---------- ALU ---------- */

export function alu(a: number, b: number, fn: number): number {
  switch (fn) {
    case ALUFN.ADD: return (a + b) & 255;
    case ALUFN.SUB: return (a - b) & 255;
    case ALUFN.AND: return a & b;
    case ALUFN.OR: return a | b;
    case ALUFN.XOR: return a ^ b;
    case ALUFN.CMPEQ: return a === b ? 1 : 0;
    case ALUFN.CMPLT: return a < b ? 1 : 0;
    case ALUFN.SHL: return (a << (b & 7)) & 255;
    case ALUFN.SHR: return a >> (b & 7);
  }
  return 0;
}

const ALU_PAIRS: [number, number][] = [[0, 0], [5, 3], [3, 5], [200, 100], [255, 1], [7, 7], [128, 7], [1, 9], [170, 85], [96, 2]];
const ALU_CASES = Object.values(ALUFN).flatMap((fn) => ALU_PAIRS.map(([a, b]) => [a, b, fn]));

/* ---------- Sequential scripts ---------- */

/** Register file: reads are combinational (checked before and after every edge), writes happen at the edge. */
function regfileSteps(): SeqStep[] {
  const ticks: Ins[] = [
    { WA: 0, WD: 42, WE: 1, RA: 0, RB: 1 },
    { WA: 1, WD: 7, RB: 1 },
    { WA: 2, WD: 200, RA: 2 },
    { WA: 3, WD: 99, RA: 3, RB: 0 },
    { WE: 0, WA: 1, WD: 5, RA: 1, RB: 2 },
    { WE: 1, WA: 0, WD: 255, RA: 0, RB: 3 },
    { WE: 0, RA: 2, RB: 1 },
    { WE: 1, WA: 2, WD: 13, RA: 2, RB: 2 },
    { WE: 0, RA: 3, RB: 0 },
  ];
  const steps: SeqStep[] = [];
  const regs = [0, 0, 0, 0];
  const cur: Ins = {};
  const out = () => ({ A: regs[cur.RA!]!, B: regs[cur.RB!]! });
  for (const t of ticks) {
    Object.assign(cur, t);
    steps.push({ set: { CLK: 0, ...t }, expect: out() });
    if (cur.WE && cur.WA !== 3) regs[cur.WA!] = cur.WD!;
    steps.push({ set: { CLK: 1 }, expect: out() });
  }
  return steps;
}

/** Program counter: PCSEL 0 = PC + 1, 1 = LIT, 2 = RA. RST wins. Nothing is checked while RST is high before an edge, so a clear that acts at once works too. */
function pcSteps(): SeqStep[] {
  const ticks: Ins[] = [
    { RST: 1, PCSEL: 0, LIT: 0, RA: 0 },
    { RST: 0 },
    {},
    { PCSEL: 1, LIT: 40 },
    { PCSEL: 0 },
    {},
    { PCSEL: 2, RA: 7, LIT: 99 },
    { PCSEL: 0 },
    { PCSEL: 1, LIT: 255 },
    { PCSEL: 0 },
    { PCSEL: 2, RA: 128 },
    { PCSEL: 0, RST: 1 },
    { RST: 0 },
    {},
  ];
  const steps: SeqStep[] = [];
  let pc = 0;
  const cur: Ins = {};
  const out = () => ({ PC: pc, PC1: (pc + 1) & 255 });
  ticks.forEach((t, i) => {
    Object.assign(cur, t);
    steps.push({ set: { CLK: 0, ...t }, ...(i > 0 && !cur.RST ? { expect: out() } : {}) });
    pc = cur.RST ? 0 : cur.PCSEL === 1 ? cur.LIT! : cur.PCSEL === 2 ? cur.RA! : (pc + 1) & 255;
    steps.push({ set: { CLK: 1 }, expect: out() });
  });
  return steps;
}

/* ---------- Programs for the datapath levels ---------- */

const BREATH: CpuProgram[] = [
  { name: "Seven", src: `LDI(7, R0)\nOUT(R0)`, tests: [[]] },
  { name: "Add a constant", src: `LDI(5, R0)\nADDC(R0, 3, R1)\nOUT(R1)\nOUT(R0)`, tests: [[]] },
  { name: "Count up", src: `LDI(1, R2)\nADDC(R2, 1, R2)\nADDC(R2, 1, R2)\nOUT(R2)\nADDC(R2, -4, R1)\nOUT(R1)`, tests: [[]] },
  { name: "R3 stays 0", src: `LDI(9, R3)\nOUT(R3)\nADDC(R3, 4, R0)\nOUT(R0)`, tests: [[]] },
];

const LOOPS: CpuProgram[] = [
  { name: "Countdown", src: `LDI(3, R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()`, tests: [[]] },
  { name: "Count to five", src: `LDI(0, R0)\nloop: ADDC(R0, 1, R0)\nOUT(R0)\nADDC(R0, -5, R1)\nBNE(R1, loop)\nHALT()`, tests: [[]] },
  { name: "Skip ahead", src: `LDI(0, R1)\nBEQ(R1, skip)\nOUT(R1)\nskip: LDI(4, R0)\nBNE(R3, skip)\nOUT(R0)\nHALT()`, tests: [[]] },
  { name: "Return address", src: `BR(next, R2)\nnext: OUT(R2)\nBEQ(R3, last, R1)\nlast: OUT(R1)\nHALT()`, tests: [[]] },
];

const MEMIO: CpuProgram[] = [
  { name: "Echo", src: `IN(R0)\nOUT(R0)\nHALT()`, tests: [[7], [200]] },
  { name: "Plus one", src: `next: IN(R0)\nBEQ(R0, done)\nADDC(R0, 1, R0)\nOUT(R0)\nBR(next)\ndone: HALT()`, tests: [[5, 7, 0], [255, 0]] },
  { name: "Swap", src: `IN(R0)\nIN(R1)\nST(R0, 10, R3)\nST(R1, 11, R3)\nLD(R3, 11, R2)\nOUT(R2)\nLD(R3, 10, R2)\nOUT(R2)\nHALT()`, tests: [[4, 9]] },
  {
    name: "Stack it",
    src: `LDI(30, R1)\nnext: IN(R0)\nBEQ(R0, out)\nST(R0, 0, R1)\nADDC(R1, 1, R1)\nBR(next)\nout: ADDC(R1, -1, R1)\nLD(R1, 0, R0)\nOUT(R0)\nADDC(R1, -30, R2)\nBNE(R2, out)\nHALT()`,
    tests: [[1, 2, 3, 0], [9, 8, 0]],
  },
];

/** Every instruction at least once, with answers you can check by hand. */
export const TORTURE: CpuProgram = {
  name: "Torture test",
  src: `LDI(12, R0)
LDI(10, R1)
SUB(R0, R1, R2)    | 2
OUT(R2)
SUB(R1, R0, R2)    | 254: it wraps around
OUT(R2)
AND(R0, R1, R2)    | 8
OUT(R2)
OR(R0, R1, R2)     | 14
OUT(R2)
XOR(R0, R1, R2)    | 6
OUT(R2)
CMPEQ(R0, R1, R2)  | 0
OUT(R2)
CMPEQ(R0, R0, R2)  | 1
OUT(R2)
CMPLT(R1, R0, R2)  | 1
OUT(R2)
CMPLT(R0, R1, R2)  | 0
OUT(R2)
LDI(1, R2)
SHL(R0, R2, R2)    | 24
OUT(R2)
LDI(2, R2)
SHR(R0, R2, R2)    | 3
OUT(R2)
ANDC(R0, 6, R2)    | 4
OUT(R2)
ADD(R0, R1, R2)    | 22
ST(R2, 100, R3)
LD(R3, 100, R1)
OUT(R1)
LDI(there, R1)
JMP(R1, R2)
OUT(R0)            | skipped
there: OUT(R2)
HALT()`,
  tests: [[]],
};

/** The finale: every reference program from the programming chapter, on every one of its tests. */
export const FINALE: CpuProgram[] = [...PUZZLES.map((p) => ({ name: p.title, src: p.reference, tests: p.tests.map((t) => t.inputs) })), TORTURE];

/* ---------- Levels ---------- */

const CHIP_COLOR = { decode: "#f97316", alu8: "#f43f5e", regfile8: "#6366f1", pc8: "#22d3ee" };
const CPU_ALLOWED = ["reg", "ram", "add", "mux", "decoder", "cmp", "and", "or", "xor", "not", "split", "merge", "const", "tag-send", "tag-recv"];
const CORE = [{ label: "INSTR", bits: 16 }];

export const CPU_LEVELS: Record<string, Omit<Level, "id">> = {
  decode: {
    chapter: 5,
    title: { en: "Read the instruction" },
    story: {
      en: "Every Mini-Beta instruction starts with a 4-bit OP code. Turn OP into the control lines that steer the rest of the CPU: which ALU job (ALUFN), whether the second number is the literal (BSEL), which value is written back (WDSEL: 0 ALU, 1 PC+1, 2 memory), whether a register is written (WERF), memory is written (MWR), and which jump this is (BEQ, BNE, JMP). The table has every row.",
    },
    inputs: [{ label: "OP", bits: 4 }],
    outputs: [{ label: "ALUFN", bits: 4 }, { label: "BSEL" }, { label: "RA2SEL" }, { label: "WDSEL", bits: 2 }, { label: "WERF" }, { label: "MWR" }, { label: "BEQ" }, { label: "BNE" }, { label: "JMP" }],
    allowed: ["decoder", "or", "not", "and", "split", "merge", "const", "rom"],
    chips: [],
    fn: ([op]) => {
      const c = control(op!);
      return CONTROL_OUTS.map((k) => c[k]);
    },
    par: 16,
    unlock: { name: "Control", glyph: "CTL", color: CHIP_COLOR.decode },
  },
  alu8: {
    chapter: 5,
    title: { en: "The Mini-Beta ALU" },
    story: {
      en: "One box, nine jobs, 8 bits wide. FN picks the job: 0 A+B, 1 A−B, 2 AND, 3 OR, 4 XOR, 5 A=B?, 6 A<B?, 7 A shifted left by B, 8 A shifted right by B. The comparisons answer 1 or 0, and shifts use only the low 3 bits of B.",
    },
    inputs: [{ label: "A", bits: 8 }, { label: "B", bits: 8 }, { label: "FN", bits: 4 }],
    outputs: [{ label: "Y", bits: 8 }],
    allowed: ["add", "and", "or", "xor", "not", "cmp", "mux", "split", "merge", "const"],
    chips: [],
    fn: ([a, b, fn]) => [alu(a!, b!, fn!)],
    cases: ALU_CASES,
    par: 4,
    unlock: { name: "ALU 8", glyph: "ALU8", color: CHIP_COLOR.alu8 },
  },
  regfile8: {
    chapter: 5,
    title: { en: "Registers R0–R3" },
    story: {
      en: "The Mini-Beta's register file: four 8-bit registers, two reads and one write at once, like the one you built in Memory. One twist from MIT's Beta: R3 always reads 0, and writing to it does nothing.",
    },
    inputs: [{ label: "WA", bits: 2 }, { label: "WD", bits: 8 }, { label: "WE" }, { label: "RA", bits: 2 }, { label: "RB", bits: 2 }, { label: "CLK" }],
    outputs: [{ label: "A", bits: 8 }, { label: "B", bits: 8 }],
    allowed: ["reg", "decoder", "mux", "and", "not", "const", "split", "merge"],
    chips: [],
    steps: regfileSteps(),
    par: 3,
    unlock: { name: "Registers", glyph: "REGS", color: CHIP_COLOR.regfile8 },
  },
  pc8: {
    chapter: 5,
    title: { en: "Where next?" },
    story: {
      en: "The program counter holds the address of the instruction running now. At each tick it moves to PC+1, or jumps: PCSEL = 1 jumps to LIT, PCSEL = 2 jumps to RA. RST = 1 sends it back to 0. Also show PC1 = PC + 1: branches save it as a return address.",
    },
    inputs: [{ label: "LIT", bits: 8 }, { label: "RA", bits: 8 }, { label: "PCSEL", bits: 2 }, { label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "PC", bits: 8 }, { label: "PC1", bits: 8 }],
    allowed: ["reg", "add", "mux", "const", "split", "merge", "not", "and", "or"],
    chips: [],
    steps: pcSteps(),
    par: 0,
    unlock: { name: "PC", glyph: "PC", color: CHIP_COLOR.pc8 },
  },
  breath: {
    chapter: 5,
    title: { en: "First breath" },
    story: {
      en: "Put the parts together and run your first programs! Each tick, your CPU gets INSTR, the instruction at address PC. Handle just two: ADDC (Rc = Ra + literal; LDI is ADDC from R3) and OUT (a store to address 255: put register Rc on OUT and raise OUTEN). RST is high for the first tick.",
    },
    inputs: [...CORE, { label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "PC", bits: 8 }, { label: "OUT", bits: 8 }, { label: "OUTEN" }],
    allowed: CPU_ALLOWED,
    chips: ["decode", "alu8", "regfile8", "pc8"],
    cpu: { programs: BREATH },
    par: 19,
  },
  loops: {
    chapter: 5,
    title: { en: "Loops" },
    story: {
      en: "Teach your CPU to decide. BEQ(Ra, label) jumps when Ra is 0, BNE when it isn't, and both save PC+1 in Rc (R3 throws it away). A branch to itself is HALT(). Your CPU from First breath is already here: add the branches.",
    },
    inputs: [...CORE, { label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "PC", bits: 8 }, { label: "OUT", bits: 8 }, { label: "OUTEN" }],
    allowed: CPU_ALLOWED,
    chips: ["decode", "alu8", "regfile8", "pc8"],
    cpu: { programs: LOOPS },
    carry: "breath",
    par: 24,
  },
  memio: {
    chapter: 5,
    title: { en: "Memory and input" },
    story: {
      en: "Give your CPU a memory. LD(Ra, lit, Rc) reads memory[Ra + lit] into Rc and ST(Rc, lit, Ra) writes Rc there. Two addresses are special: loading from 254 reads IN (raise INRD so the next input comes along) and storing to 255 is OUT.",
    },
    inputs: [...CORE, { label: "IN", bits: 8 }, { label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "PC", bits: 8 }, { label: "OUT", bits: 8 }, { label: "OUTEN" }, { label: "INRD" }],
    allowed: CPU_ALLOWED,
    chips: ["decode", "alu8", "regfile8", "pc8"],
    cpu: { programs: MEMIO },
    carry: "loops",
    par: 27,
  },
  minibeta: {
    chapter: 5,
    title: { en: "The Mini-Beta" },
    story: {
      en: "The whole instruction set: every ALU operation (with Rb, or the literal for ADDC and ANDC), and JMP to the address in Ra. Your CPU must run every program from Program the CPU, plus the torture test, exactly like the reference. Then it's a real computer.",
    },
    inputs: [...CORE, { label: "IN", bits: 8 }, { label: "RST" }, { label: "CLK" }],
    outputs: [{ label: "PC", bits: 8 }, { label: "OUT", bits: 8 }, { label: "OUTEN" }, { label: "INRD" }],
    allowed: CPU_ALLOWED,
    chips: ["decode", "alu8", "regfile8", "pc8"],
    cpu: { programs: FINALE },
    carry: "memio",
    par: 31,
    unlock: { name: "Mini-Beta", glyph: "CPU", color: "#facc15" },
  },
};

export const CPU_ORDER = Object.keys(CPU_LEVELS);

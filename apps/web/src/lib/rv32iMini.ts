/**
 * Tiny RV32I teaching core — enough ops to feel like a computer, not a poster.
 * Not a full privileged ISA; intentional subset for MIT-style datapath labs.
 */

export type RegFile = Int32Array; // x0..x31, x0 hardwired 0 on write

export type MiniOp =
  | { kind: "addi"; rd: number; rs1: number; imm: number }
  | { kind: "add"; rd: number; rs1: number; rs2: number }
  | { kind: "sub"; rd: number; rs1: number; rs2: number }
  | { kind: "and"; rd: number; rs1: number; rs2: number }
  | { kind: "or"; rd: number; rs1: number; rs2: number }
  | { kind: "xor"; rd: number; rs1: number; rs2: number }
  | { kind: "beq"; rs1: number; rs2: number; offset: number }
  | { kind: "bne"; rs1: number; rs2: number; offset: number }
  | { kind: "lw"; rd: number; rs1: number; imm: number }
  | { kind: "sw"; rs1: number; rs2: number; imm: number }
  | { kind: "halt" };

export type RunMode = "single" | "pipe5";

export type StepTrace = {
  pc: number;
  asm: string;
  cyclesAdded: number;
  stall?: boolean;
};

export type RunResult = {
  regs: number[];
  mem: number[];
  pc: number;
  instructions: number;
  cycles: number;
  cpi: number;
  ipc: number;
  stalls: number;
  halted: boolean;
  trace: StepTrace[];
  mode: RunMode;
};

const REG_RE = /^x([0-9]|[12][0-9]|3[01])$/i;

function parseReg(tok: string): number {
  const t = tok.trim().toLowerCase().replace(/,$/, "");
  if (t === "zero") return 0;
  const m = t.match(REG_RE);
  if (!m) throw new Error(`bad reg ${tok}`);
  return Number(m[1]);
}

function parseImm(tok: string): number {
  const t = tok.trim().replace(/,$/, "");
  if (t.startsWith("0x") || t.startsWith("0X")) return Number.parseInt(t, 16) | 0;
  return Number.parseInt(t, 10) | 0;
}

/** Parse simplified assembly; labels supported for branches. */
export function parseAsm(source: string): MiniOp[] {
  const lines = source
    .split("\n")
    .map((l) => l.replace(/#.*$/, "").trim())
    .filter(Boolean);

  const labels = new Map<string, number>();
  const bare: { raw: string; idx: number }[] = [];
  let i = 0;
  for (const line of lines) {
    if (line.endsWith(":")) {
      labels.set(line.slice(0, -1).toLowerCase(), i);
      continue;
    }
    bare.push({ raw: line, idx: i });
    i += 1;
  }

  const ops: MiniOp[] = [];
  for (const { raw, idx } of bare) {
    const parts = raw.replace(/,/g, " ").split(/\s+/).filter(Boolean);
    const mnem = parts[0]!.toLowerCase();
    const a = parts[1] ?? "";
    const b = parts[2] ?? "";
    const c = parts[3] ?? "";

    if (mnem === "halt" || mnem === "ebreak") {
      ops.push({ kind: "halt" });
      continue;
    }
    if (mnem === "addi") {
      ops.push({ kind: "addi", rd: parseReg(a), rs1: parseReg(b), imm: parseImm(c) });
      continue;
    }
    if (mnem === "add" || mnem === "sub" || mnem === "and" || mnem === "or" || mnem === "xor") {
      ops.push({
        kind: mnem,
        rd: parseReg(a),
        rs1: parseReg(b),
        rs2: parseReg(c),
      } as MiniOp);
      continue;
    }
    if (mnem === "beq" || mnem === "bne") {
      const target = c.toLowerCase();
      let offset: number;
      if (labels.has(target)) offset = labels.get(target)! - idx;
      else offset = parseImm(c);
      ops.push({ kind: mnem, rs1: parseReg(a), rs2: parseReg(b), offset });
      continue;
    }
    if (mnem === "lw") {
      // lw rd, imm(rs1)
      const m = raw.match(/lw\s+(\w+)\s*,\s*(-?\w+)\s*\(\s*(\w+)\s*\)/i);
      if (!m) throw new Error(`bad lw: ${raw}`);
      ops.push({ kind: "lw", rd: parseReg(m[1]!), imm: parseImm(m[2]!), rs1: parseReg(m[3]!) });
      continue;
    }
    if (mnem === "sw") {
      const m = raw.match(/sw\s+(\w+)\s*,\s*(-?\w+)\s*\(\s*(\w+)\s*\)/i);
      if (!m) throw new Error(`bad sw: ${raw}`);
      ops.push({ kind: "sw", rs2: parseReg(m[1]!), imm: parseImm(m[2]!), rs1: parseReg(m[3]!) });
      continue;
    }
    if (mnem === "li") {
      // pseudo: li rd, imm -> addi rd, x0, imm
      ops.push({ kind: "addi", rd: parseReg(a), rs1: 0, imm: parseImm(b) });
      continue;
    }
    if (mnem === "mv") {
      ops.push({ kind: "addi", rd: parseReg(a), rs1: parseReg(b), imm: 0 });
      continue;
    }
    if (mnem === "nop") {
      ops.push({ kind: "addi", rd: 0, rs1: 0, imm: 0 });
      continue;
    }
    throw new Error(`unsupported op: ${mnem}`);
  }
  if (ops.length === 0 || ops[ops.length - 1]!.kind !== "halt") ops.push({ kind: "halt" });
  return ops;
}

export function opToAsm(op: MiniOp): string {
  switch (op.kind) {
    case "addi":
      return `addi x${op.rd}, x${op.rs1}, ${op.imm}`;
    case "add":
    case "sub":
    case "and":
    case "or":
    case "xor":
      return `${op.kind} x${op.rd}, x${op.rs1}, x${op.rs2}`;
    case "beq":
    case "bne":
      return `${op.kind} x${op.rs1}, x${op.rs2}, ${op.offset}`;
    case "lw":
      return `lw x${op.rd}, ${op.imm}(x${op.rs1})`;
    case "sw":
      return `sw x${op.rs2}, ${op.imm}(x${op.rs1})`;
    case "halt":
      return "halt";
  }
}

function writeReg(regs: Int32Array, rd: number, v: number) {
  if (rd !== 0) regs[rd] = v | 0;
}

function readsRs(op: MiniOp): number[] {
  switch (op.kind) {
    case "addi":
    case "lw":
      return [op.rs1];
    case "sw":
      return [op.rs1, op.rs2];
    case "beq":
    case "bne":
      return [op.rs1, op.rs2];
    case "add":
    case "sub":
    case "and":
    case "or":
    case "xor":
      return [op.rs1, op.rs2];
    default:
      return [];
  }
}

function writesRd(op: MiniOp): number | null {
  switch (op.kind) {
    case "addi":
    case "add":
    case "sub":
    case "and":
    case "or":
    case "xor":
    case "lw":
      return op.rd;
    default:
      return null;
  }
}

/**
 * Execute program.
 * single: 1 cycle / instruction
 * pipe5: 1 CPI ideal + 1 stall cycle on load-use or taken branch (teaching model)
 */
export function runProgram(
  source: string,
  mode: RunMode = "single",
  opts?: { maxSteps?: number; memWords?: number },
): RunResult {
  const prog = parseAsm(source);
  const regs = new Int32Array(32);
  const mem = new Int32Array(opts?.memWords ?? 256);
  let pc = 0;
  let cycles = 0;
  let instructions = 0;
  let stalls = 0;
  const trace: StepTrace[] = [];
  const maxSteps = opts?.maxSteps ?? 10_000;
  let lastLoadRd: number | null = null;
  let halted = false;

  for (let step = 0; step < maxSteps; step++) {
    if (pc < 0 || pc >= prog.length) break;
    const op = prog[pc]!;
    const asm = opToAsm(op);
    let cyclesAdded = 1;
    let stalled = false;

    if (mode === "pipe5") {
      // load-use hazard
      if (lastLoadRd != null && readsRs(op).includes(lastLoadRd) && lastLoadRd !== 0) {
        cyclesAdded += 1;
        stalls += 1;
        stalled = true;
      }
    }

    if (op.kind === "halt") {
      cycles += cyclesAdded;
      instructions += 1;
      trace.push({ pc, asm, cyclesAdded, stall: stalled });
      halted = true;
      break;
    }

    let nextPc = pc + 1;
    let taken = false;

    switch (op.kind) {
      case "addi":
        writeReg(regs, op.rd, (regs[op.rs1]! + op.imm) | 0);
        break;
      case "add":
        writeReg(regs, op.rd, (regs[op.rs1]! + regs[op.rs2]!) | 0);
        break;
      case "sub":
        writeReg(regs, op.rd, (regs[op.rs1]! - regs[op.rs2]!) | 0);
        break;
      case "and":
        writeReg(regs, op.rd, regs[op.rs1]! & regs[op.rs2]!);
        break;
      case "or":
        writeReg(regs, op.rd, regs[op.rs1]! | regs[op.rs2]!);
        break;
      case "xor":
        writeReg(regs, op.rd, regs[op.rs1]! ^ regs[op.rs2]!);
        break;
      case "beq":
        if (regs[op.rs1] === regs[op.rs2]) {
          nextPc = pc + op.offset;
          taken = true;
        }
        break;
      case "bne":
        if (regs[op.rs1] !== regs[op.rs2]) {
          nextPc = pc + op.offset;
          taken = true;
        }
        break;
      case "lw": {
        const addr = ((regs[op.rs1]! + op.imm) | 0) >>> 2;
        const v = mem[addr % mem.length] ?? 0;
        writeReg(regs, op.rd, v);
        break;
      }
      case "sw": {
        const addr = ((regs[op.rs1]! + op.imm) | 0) >>> 2;
        mem[addr % mem.length] = regs[op.rs2]!;
        break;
      }
    }

    if (mode === "pipe5" && taken) {
      cyclesAdded += 1; // branch mispredict / flush tax (teaching)
      stalls += 1;
      stalled = true;
    }

    lastLoadRd = op.kind === "lw" ? op.rd : null;
    cycles += cyclesAdded;
    instructions += 1;
    const step: StepTrace = { pc, asm, cyclesAdded };
    if (stalled) step.stall = true;
    trace.push(step);
    pc = nextPc;
  }

  const cpi = instructions > 0 ? cycles / instructions : 0;
  return {
    regs: [...regs],
    mem: [...mem],
    pc,
    instructions,
    cycles,
    cpi: Math.round(cpi * 1000) / 1000,
    ipc: cpi > 0 ? Math.round((1 / cpi) * 1000) / 1000 : 0,
    stalls,
    halted,
    trace: trace.slice(-64),
    mode,
  };
}

/** Demo programs for Core lab */
export const DEMO_PROGRAMS: {
  id: string;
  title: string;
  source: string;
  expect?: Record<number, number>;
}[] = [
  {
    id: "sum3",
    title: "Sum 1..3 into x5",
    source: `li x1, 1
li x2, 2
li x3, 3
add x5, x1, x2
add x5, x5, x3
halt
`,
    expect: { 5: 6 },
  },
  {
    id: "xor_swap",
    title: "XOR swap x1,x2",
    source: `li x1, 7
li x2, 3
xor x1, x1, x2
xor x2, x1, x2
xor x1, x1, x2
halt
`,
    expect: { 1: 3, 2: 7 },
  },
  {
    id: "branch_count",
    title: "Count down x1 → x4",
    source: `li x1, 3
li x4, 0
loop:
beq x1, x0, done
addi x4, x4, 1
addi x1, x1, -1
beq x0, x0, loop
done:
halt
`,
    expect: { 4: 3, 1: 0 },
  },
  {
    id: "load_use",
    title: "Load-use (pipe stalls)",
    source: `li x1, 0
li x2, 42
sw x2, 0(x1)
lw x3, 0(x1)
addi x4, x3, 1
halt
`,
    expect: { 3: 42, 4: 43 },
  },
];

export function checkExpect(
  result: RunResult,
  expect: Record<number, number>,
): {
  ok: boolean;
  mismatches: { reg: number; want: number; got: number }[];
} {
  const mismatches: { reg: number; want: number; got: number }[] = [];
  for (const [k, want] of Object.entries(expect)) {
    const reg = Number(k);
    const got = result.regs[reg] ?? 0;
    if ((got | 0) !== (want | 0)) mismatches.push({ reg, want, got });
  }
  return { ok: mismatches.length === 0, mismatches };
}

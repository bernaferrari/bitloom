import type { Reference } from "./solutions";
import { Net } from "./netBuilder";

/**
 * Reference circuits for chapter 6 (Your own CPU), built from library parts the way a player
 * would: a decoder and ORs for control, word-wide gates and choosers for the ALU, registers,
 * a RAM. Tests run each one through the real checker (and the CPU harness for the datapaths).
 */

/** A few word-level helpers on top of the netlist builder. */
export class Words extends Net {
  k(value: number, bits: number) {
    return this.konst(value, bits);
  }
  gate(kind: string, ins: string[], bits = 1) {
    const g = this.add(kind, { inputs: ins.length, bits });
    ins.forEach((x, i) => this.wire(x, `${g}.i${i}`));
    return `${g}.o`;
  }
  inv(x: string, bits = 1) {
    const g = this.add("not", { bits });
    this.wire(x, `${g}.i0`);
    return `${g}.o`;
  }
  mux(ins: string[], s: string, bits: number) {
    const sel = Math.log2(ins.length);
    const m = this.add("mux", { bits, sel });
    ins.forEach((x, i) => this.wire(x, `${m}.d${i}`));
    this.wire(s, `${m}.s`);
    return `${m}.o`;
  }
  decoder(s: string, sel: number) {
    const d = this.add("decoder", { sel });
    this.wire(s, `${d}.s`);
    return Array.from({ length: 1 << sel }, (_, i) => `${d}.o${i}`);
  }
  adder(a: string, b: string, bits = 8, ci?: string) {
    const g = this.add("add", { bits });
    this.wire(a, `${g}.a`);
    this.wire(b, `${g}.b`);
    if (ci) this.wire(ci, `${g}.ci`);
    return `${g}.s`;
  }
  cmp(a: string, b: string, bits = 8) {
    const g = this.add("cmp", { bits });
    this.wire(a, `${g}.a`);
    this.wire(b, `${g}.b`);
    return { lt: `${g}.lt`, eq: `${g}.eq` };
  }
  /** OR of several lines, or the line itself when there's only one. */
  any(lines: string[]) {
    return lines.length === 1 ? lines[0]! : this.gate("or", lines);
  }
  /** x shifted by `by` places (left when by > 0), zeros shifted in. */
  shifted(bits: string[], by: number) {
    const zero = this.k(0, 1);
    return this.merge(bits.map((_, i) => bits[i - by] ?? zero));
  }
}

/* ---------- The four parts ---------- */

/** Control from a 4→16 decoder: each control line is the OR of the opcodes that need it. */
function control(n: Words, op: string) {
  const d = n.decoder(op, 4);
  const lines = (ops: number[]) => n.any(ops.map((o) => d[o]!));
  return {
    alufn: n.merge([lines([1, 3, 5, 7]), lines([2, 3, 6, 7, 9]), lines([4, 5, 6, 7]), d[15]!]),
    bsel: lines([8, 9, 10, 11]),
    ra2sel: d[11]!,
    wdsel: n.merge([lines([12, 13, 14]), d[10]!]),
    werf: n.inv(d[11]!),
    mwr: d[11]!,
    beq: d[12]!,
    bne: d[13]!,
    jmp: d[14]!,
    isLd: d[10]!,
    isSt: d[11]!,
  };
}

/** The 9-job ALU: everything at once, then an 8-way chooser on FN[2:0] and SHR when FN[3] is 1. */
export function alu(n: Words, a: string, b: string, fn: string) {
  const f = n.split(fn, 4);
  const sum = n.adder(a, b);
  const diff = n.adder(a, n.inv(b, 8), 8, n.k(1, 1));
  const c = n.cmp(a, b);
  const zero7 = Array.from({ length: 7 }, () => n.k(0, 1));
  const eq = n.merge([c.eq, ...zero7]);
  const lt = n.merge([c.lt, ...zero7]);
  const ab = n.split(b, 8);
  const barrel = (dir: 1 | -1) => {
    let x = a;
    for (let k = 0; k < 3; k++) x = n.mux([x, n.shifted(n.split(x, 8), dir * (1 << k))], ab[k]!, 8);
    return x;
  };
  const low = n.mux([sum, diff, n.gate("and", [a, b], 8), n.gate("or", [a, b], 8), n.gate("xor", [a, b], 8), eq, lt, barrel(1)], n.merge([f[0]!, f[1]!, f[2]!]), 8);
  return n.mux([low, barrel(-1)], f[3]!, 8);
}

/** R0–R2 are registers, R3 is a constant 0. Returns the two read ports; `write` feeds the data in. */
export function regfile(n: Words, wa: string, we: string, ra: string, rb: string, clk: string) {
  const w = n.decoder(wa, 2);
  const regs = [0, 1, 2].map((i) => {
    const r = n.add("reg", { bits: 8 });
    n.wire(clk, `${r}.clk`);
    n.wire(n.gate("and", [w[i]!, we]), `${r}.en`);
    return r;
  });
  const q = regs.map((r) => `${r}.q`);
  const zero = n.k(0, 8);
  return { a: n.mux([...q, zero], ra, 8), b: n.mux([...q, zero], rb, 8), write: (wd: string) => regs.forEach((r) => n.wire(wd, `${r}.d`)) };
}

/** PC register (cleared by RST) and PC + 1. `next` picks what loads at the edge. */
export function pc(n: Words, rst: string, clk: string) {
  const r = n.add("reg", { bits: 8 });
  n.wire(rst, `${r}.clr`);
  n.wire(clk, `${r}.clk`);
  const q = `${r}.q`;
  return { q, plus1: n.adder(q, n.k(1, 8)), next: (d: string) => n.wire(d, `${r}.d`) };
}

/* ---------- The datapath, one stage at a time ---------- */

type Stage = "breath" | "loops" | "memio" | "full";

function cpu(stage: Stage) {
  const n = new Words();
  const at = (s: Stage) => ["breath", "loops", "memio", "full"].indexOf(stage) >= ["breath", "loops", "memio", "full"].indexOf(s);
  const b = n.split("IN:INSTR", 16);
  const op = n.merge([b[12]!, b[13]!, b[14]!, b[15]!]);
  const rc = n.merge([b[10]!, b[11]!]);
  const ra = n.merge([b[8]!, b[9]!]);
  const rb = n.merge([b[0]!, b[1]!]);
  const lit = n.merge(b.slice(0, 8));
  const ctl = control(n, op);
  const p = pc(n, "IN:RST", "IN:CLK");

  // Register file: the second read port reads Rc for stores (and for OUT), Rb otherwise.
  const port2 = at("full") ? n.mux([rb, rc], ctl.ra2sel, 2) : rc;
  const rf = regfile(n, rc, ctl.werf, ra, port2, "IN:CLK");

  // ALU: before the full stage, every instruction just adds Ra + literal.
  const y = at("full") ? alu(n, rf.a, n.mux([rf.b, lit], ctl.bsel, 8), ctl.alufn) : n.adder(rf.a, lit);

  // Output: a store to 255. Before memory exists, every store is an output.
  if (at("memio")) {
    const isOut = n.cmp(y, n.k(255, 8)).eq;
    const isIn = n.cmp(y, n.k(254, 8)).eq;
    n.wire(n.gate("and", [ctl.isSt, isOut]), "OUT:OUTEN");
    n.wire(n.gate("and", [ctl.isLd, isIn]), "OUT:INRD");
    const ram = n.add("ram", { bits: 8, addr: 8 });
    n.wire(y, `${ram}.a`);
    n.wire(rf.b, `${ram}.d`);
    n.wire(n.gate("and", [ctl.mwr, n.inv(isOut)]), `${ram}.we`);
    n.wire("IN:CLK", `${ram}.clk`);
    const mem = n.mux([`${ram}.q`, "IN:IN"], isIn, 8);
    rf.write(n.mux([y, p.plus1, mem, n.k(0, 8)], ctl.wdsel, 8));
  } else {
    n.wire(ctl.isSt, "OUT:OUTEN");
    rf.write(at("loops") ? n.mux([y, p.plus1], n.gate("or", [ctl.beq, ctl.bne]), 8) : y);
  }
  n.wire(rf.b, "OUT:OUT");

  // Next PC: PC + 1, or the literal when a branch is taken, or Ra for JMP.
  if (at("loops")) {
    const z = n.cmp(rf.a, n.k(0, 8)).eq;
    const take = n.gate("or", [n.gate("and", [ctl.beq, z]), n.gate("and", [ctl.bne, n.inv(z)])]);
    p.next(at("full") ? n.mux([p.plus1, lit, rf.a, rf.a], n.merge([take, ctl.jmp]), 8) : n.mux([p.plus1, lit], take, 8));
  } else p.next(p.plus1);
  n.wire(p.q, "OUT:PC");
  return n.ref(false);
}

export const CPU_REFERENCES: Record<string, Reference> = {
  decode: (() => {
    const n = new Words();
    const c = control(n, "IN:OP");
    n.wire(c.alufn, "OUT:ALUFN");
    n.wire(c.bsel, "OUT:BSEL");
    n.wire(c.ra2sel, "OUT:RA2SEL");
    n.wire(c.wdsel, "OUT:WDSEL");
    n.wire(c.werf, "OUT:WERF");
    n.wire(c.mwr, "OUT:MWR");
    n.wire(c.beq, "OUT:BEQ");
    n.wire(c.bne, "OUT:BNE");
    n.wire(c.jmp, "OUT:JMP");
    return n.ref(false);
  })(),
  alu8: (() => {
    const n = new Words();
    n.wire(alu(n, "IN:A", "IN:B", "IN:FN"), "OUT:Y");
    return n.ref(false);
  })(),
  regfile8: (() => {
    const n = new Words();
    const rf = regfile(n, "IN:WA", "IN:WE", "IN:RA", "IN:RB", "IN:CLK");
    rf.write("IN:WD");
    n.wire(rf.a, "OUT:A");
    n.wire(rf.b, "OUT:B");
    return n.ref(false);
  })(),
  pc8: (() => {
    const n = new Words();
    const p = pc(n, "IN:RST", "IN:CLK");
    p.next(n.mux([p.plus1, "IN:LIT", "IN:RA", "IN:RA"], "IN:PCSEL", 8));
    n.wire(p.q, "OUT:PC");
    n.wire(p.plus1, "OUT:PC1");
    return n.ref(false);
  })(),
  breath: cpu("breath"),
  loops: cpu("loops"),
  memio: cpu("memio"),
  minibeta: cpu("full"),
};

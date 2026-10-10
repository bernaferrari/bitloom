import type { Part } from "../model/types";
import type { Reference, RefPart } from "./solutions";

/* ---------- A small netlist builder for the campaign's bigger references ---------- */

/**
 * Builds a reference out of NANDs, gate for gate what a player's own chips cost: NOT 1, AND 2,
 * OR 3, XOR 4, half adder 5, full adder 9, a 4-bit chooser 13 (one shared NOT). The checker counts
 * these, so the reference's count is an honest par. `at(c, y)` places the next part (for ghosts).
 */
export class Net {
  parts: RefPart[] = [];
  wires: [string, string][] = [];
  private n = 0;
  private pos: [number, number] | null = null;
  at(c: number, y: number) {
    this.pos = [c, y];
    return this;
  }
  add(kind: string, props?: Part["props"], key?: string) {
    const k = key ?? `k${this.n++}`;
    const [c, y] = this.pos ?? [this.parts.length, 0];
    this.pos = null;
    this.parts.push({ k, kind, ...(props ? { props } : {}), c, y });
    return k;
  }
  wire(a: string, b: string) {
    this.wires.push([a, b]);
  }
  nand(a: string, b: string, key?: string) {
    const k = this.add("nand", undefined, key);
    this.wire(a, `${k}.i0`);
    this.wire(b, `${k}.i1`);
    return `${k}.o`;
  }
  nor(a: string, b: string, key?: string) {
    const k = this.add("nor", undefined, key);
    this.wire(a, `${k}.i0`);
    this.wire(b, `${k}.i1`);
    return `${k}.o`;
  }
  not(a: string, key?: string) {
    return this.nand(a, a, key);
  }
  and(a: string, b: string) {
    return this.not(this.nand(a, b));
  }
  or(a: string, b: string) {
    return this.nand(this.not(a), this.not(b));
  }
  /** NOR from NANDs (4), as a player's NOR chip. */
  nor4(a: string, b: string) {
    return this.not(this.or(a, b));
  }
  xor(a: string, b: string) {
    const m = this.nand(a, b);
    return this.nand(this.nand(a, m), this.nand(b, m));
  }
  xnor(a: string, b: string) {
    return this.not(this.xor(a, b));
  }
  /** a·b + c·d in two levels of NAND (3 gates). */
  sop(a: string, b: string, c: string, d: string) {
    return this.nand(this.nand(a, b), this.nand(c, d));
  }
  half(a: string, b: string): [string, string] {
    const m = this.nand(a, b);
    return [this.nand(this.nand(a, m), this.nand(b, m)), this.not(m)];
  }
  full(a: string, b: string, cin: string): [string, string] {
    const m1 = this.nand(a, b);
    const x = this.nand(this.nand(a, m1), this.nand(b, m1));
    const m2 = this.nand(x, cin);
    return [this.nand(this.nand(x, m2), this.nand(cin, m2)), this.nand(m2, m1)];
  }
  split(bus: string, bits: number) {
    const k = this.add("split", { bits });
    this.wire(bus, `${k}.i`);
    return Array.from({ length: bits }, (_, i) => `${k}.b${i}`);
  }
  merge(ends: string[], to?: string) {
    const k = this.add("merge", { bits: ends.length });
    ends.forEach((e, i) => this.wire(e, `${k}.b${i}`));
    if (to) this.wire(`${k}.o`, to);
    return `${k}.o`;
  }
  konst(value: number, bits = 1) {
    return `${this.add("const", { bits, value })}.o`;
  }
  dff(clk: string, key?: string) {
    const k = this.add("dff", undefined, key);
    this.wire(clk, `${k}.clk`);
    return { d: `${k}.d`, q: `${k}.q`, qn: `${k}.qn` };
  }
  /** Bit-wide chooser: b when s is 1, sharing one NOT (13 gates for 4 bits). */
  muxBus(a: string[], b: string[], s: string) {
    const ns = this.not(s);
    return a.map((x, i) => this.nand(this.nand(x, ns), this.nand(b[i]!, s)));
  }
  /** +1: bit 0 just flips, the rest is a half-adder chain (16 gates for 4 bits). */
  inc(x: string[]): [string[], string] {
    const y = [this.not(x[0]!)];
    let c = x[0]!;
    for (let i = 1; i < x.length; i++) {
      const [s, co] = this.half(x[i]!, c);
      y.push(s);
      c = co;
    }
    return [y, c];
  }
  addBus(a: string[], b: string[], cin: string): [string[], string] {
    let c = cin;
    const s: string[] = [];
    a.forEach((x, i) => {
      const [si, co] = this.full(x, b[i]!, c);
      s.push(si);
      c = co;
    });
    return [s, c];
  }
  /** A word register: four flip-flops behind a load chooser. Returns Q bits. */
  reg(d: string[], ld: string, clk: string) {
    const ffs = d.map(() => this.dff(clk));
    const next = this.muxBus(ffs.map((f) => f.q), d, ld);
    next.forEach((x, i) => this.wire(x, ffs[i]!.d));
    return ffs.map((f) => f.q);
  }
  /** One of four words by a 2-bit select (three choosers, 39 gates). */
  pick(words: string[][], s0: string, s1: string) {
    return this.muxBus(this.muxBus(words[0]!, words[1]!, s0), this.muxBus(words[2]!, words[3]!, s0), s1);
  }
  /** 2→4 decoder (10 gates), lines 0..3. */
  dec(a1: string, a0: string) {
    const n1 = this.not(a1);
    const n0 = this.not(a0);
    return [this.and(n1, n0), this.and(n1, a0), this.and(a1, n0), this.and(a1, a0)];
  }
  ref(ghost = false, partial?: string[]): Reference {
    return { parts: this.parts, wires: this.wires, ghost, ...(partial ? { partial } : {}) };
  }
}

export const build = (f: (n: Net) => void, ghost = false, partial?: string[]) => {
  const n = new Net();
  f(n);
  return n.ref(ghost, partial);
};


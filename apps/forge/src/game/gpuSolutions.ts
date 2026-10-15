import type { Reference } from "./solutions";
import { Words } from "./cpuSolutions";
import { R2 } from "./gpuLevels";

/**
 * Reference circuits for chapters 8 (Making it fast) and 9 (Toward a GPU). Tests run each one
 * through the real checker, and its score (gates, delay, or both) is the level's par.
 * Wire ends: "IN:A" a level input, "OUT:Y" a level output, "SCR:x" a pin of the level's Screen.
 */

class Gpu extends Words {
  and(a: string, b: string) {
    return this.gate("and", [a, b]);
  }
  or(a: string, b: string) {
    return this.gate("or", [a, b]);
  }
  /** A pipeline register: one word, loaded on every rising edge. */
  stage(d: string, clk: string, bits = 4) {
    const r = this.add("reg", { bits });
    this.wire(d, `${r}.d`);
    this.wire(clk, `${r}.clk`);
    return `${r}.q`;
  }
  /** Word-wide AND of x with one bit copied across the word. */
  gateBy(x: string, b: string, bits: number) {
    return this.gate("and", [x, this.merge(Array.from({ length: bits }, () => b))], bits);
  }
  /** A > B, from a comparator. */
  cmpGt(a: string, b: string, bits: number) {
    const g = this.add("cmp", { bits });
    this.wire(a, `${g}.a`);
    this.wire(b, `${g}.b`);
    return `${g}.gt`;
  }
  /** 4 × 4 → 8 bits: four rows of ANDs, shifted and added (4 gates: word-wide ANDs). */
  mul(a: string, b: string) {
    const bb = this.split(b, 4);
    const zero = this.k(0, 1);
    const rows = bb.map((bi, i) => {
      const pp = this.split(this.gateBy(a, bi, 4), 4);
      return this.merge(Array.from({ length: 8 }, (_, j) => pp[j - i] ?? zero));
    });
    return this.adder(this.adder(rows[0]!, rows[1]!, 8), this.adder(rows[2]!, rows[3]!, 8), 8);
  }
  /** Fold a 4-bit coordinate: X[2:0] XOR NOT X3 (2 gates). Returns 3 bits as a 4-bit word (top bit 0). */
  fold(x: string, wide = false) {
    const [x0, x1, x2, x3] = this.split(x, 4);
    const n = this.inv(x3!);
    const d = this.split(this.gate("xor", [this.merge([x0!, x1!, x2!]), this.merge([n, n, n])], 3), 3);
    return wide ? this.merge([d[0]!, d[1]!, d[2]!, this.k(0, 1)]) : this.merge(d);
  }
  circle(x: string, y: string) {
    const dx = this.fold(x, true);
    const dy = this.fold(y, true);
    return this.cmp(this.adder(this.mul(dx, dx), this.mul(dy, dy), 8), this.k(R2, 8), 8).lt;
  }
  /** Left edge: 2X + Y ≥ 15, as 2X + Y > 14 on 6 bits. */
  leftEdge(xb: string[], yb: string[]) {
    const z = this.k(0, 1);
    const sum = this.adder(this.merge([z, ...xb, z]), this.merge([...yb, z, z]), 6);
    return this.cmpGt(sum, this.k(14, 6), 6);
  }
  triangle(x: string, y: string) {
    const xb = this.split(x, 4);
    const yb = this.split(y, 4);
    const left = this.leftEdge(xb, yb);
    // right edge: 2X ≤ Y + 15, i.e. 2X < Y + 16 (Y + 16 is Y with a 1 on top: free)
    const right = this.cmp(this.merge([this.k(0, 1), ...xb]), this.merge([...yb, this.k(1, 1)]), 5).lt;
    const base = this.cmp(y, this.k(14, 4), 4).lt;
    return this.gate("and", [left, right, base]);
  }
}

const ref = (f: (n: Gpu) => void): Reference => {
  const n = new Gpu();
  f(n);
  return n.ref(false);
};

const sum = (n: Gpu, a: string, b: string) => n.adder(a, b, 4);

export const SPEED_REFERENCES: Record<string, Reference> = {
  /* ---------------- Chapter 8 — Making it fast ---------------- */
  // C4 = G3 + P3·G2 + P3·P2·G1 + P3·P2·P1·G0 + P3·P2·P1·P0·C0: three gate delays
  carry4: ref((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const g = a.map((x, i) => n.and(x, b[i]!));
    const p = a.map((x, i) => n.or(x, b[i]!));
    const terms = [g[3]!, n.gate("and", [p[3]!, g[2]!]), n.gate("and", [p[3]!, p[2]!, g[1]!]), n.gate("and", [p[3]!, p[2]!, p[1]!, g[0]!]), n.gate("and", [p[3]!, p[2]!, p[1]!, p[0]!, "IN:C0"])];
    n.wire(n.gate("or", terms), "OUT:C4");
  }),
  // every carry from G and P in two levels, then S = P ⊕ C: four gate delays
  cla4: ref((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const g = a.map((x, i) => n.and(x, b[i]!));
    const p = a.map((x, i) => n.gate("xor", [x, b[i]!]));
    const carry = (i: number) => {
      // C(i) = G(i-1) + P(i-1)·G(i-2) + … + P(i-1)…P(1)·G(0)
      const terms: string[] = [];
      for (let j = i - 1; j >= 0; j--) {
        const ps = p.slice(j + 1, i);
        terms.push(ps.length ? n.gate("and", [...ps, g[j]!]) : g[j]!);
      }
      return n.any(terms);
    };
    const c = [1, 2, 3, 4].map(carry);
    n.merge([p[0]!, ...[1, 2, 3].map((i) => n.gate("xor", [p[i]!, c[i - 1]!]))], "OUT:S");
    n.wire(c[3]!, "OUT:C");
  }),
  // one register row between the two adders (C waits in a register of its own): period 2
  pipe: ref((n) => {
    const ab = n.stage(sum(n, "IN:A", "IN:B"), "IN:CLK");
    const c = n.stage("IN:C", "IN:CLK");
    n.wire(sum(n, ab, c), "OUT:Y");
  }),
  // two register rows, one adder per stage; C and D wait their turn
  pipe2: ref((n) => {
    const ab = n.stage(sum(n, "IN:A", "IN:B"), "IN:CLK");
    const c = n.stage("IN:C", "IN:CLK");
    const d1 = n.stage("IN:D", "IN:CLK");
    const abc = n.stage(sum(n, ab, c), "IN:CLK");
    const d2 = n.stage(d1, "IN:CLK");
    n.wire(sum(n, abc, d2), "OUT:Y");
  }),
  // a RAM of four lines {valid, tag}: always refill the line, HIT = valid AND tags equal
  cache: ref((n) => {
    const [a0, a1, a2, a3] = n.split("IN:ADDR", 4);
    const ram = n.add("ram", { bits: 3, addr: 2 });
    n.wire(n.merge([a0!, a1!]), `${ram}.a`);
    n.wire(n.merge([a2!, a3!, n.k(1, 1)]), `${ram}.d`);
    n.wire(n.k(1, 1), `${ram}.we`);
    n.wire("IN:CLK", `${ram}.clk`);
    const [t0, t1, v] = n.split(`${ram}.q`, 3);
    const same = n.cmp(n.merge([t0!, t1!]), n.merge([a2!, a3!]), 2).eq;
    n.wire(n.and(v!, same), "OUT:HIT");
  }),
  // next high bit = MAJ(T, s1, s0), next low bit = MAJ(T, s1, ¬s0); P = s1. Two majority votes in NANDs.
  predict: ref((n) => {
    const f1 = n.dff("IN:CLK", "hi");
    const f0 = n.dff("IN:CLK", "lo");
    const maj = (a: string, b: string, c: string) => {
      const t = n.nand(n.nand(a, b), n.nand(a, c));
      return n.nand(n.not(t), n.nand(b, c));
    };
    n.wire(maj("IN:T", f1.q, f0.q), f1.d);
    n.wire(maj("IN:T", f1.q, f0.qn), f0.d);
    n.wire(f1.q, "OUT:P");
  }),

  /* ---------------- Chapter 9 — Toward a GPU ---------------- */
  gradient: ref((n) => {
    const a = n.add("add", { bits: 4 });
    n.wire("IN:X", `${a}.a`);
    n.wire("IN:Y", `${a}.b`);
    const s = n.split(`${a}.s`, 4);
    n.merge([s[2]!, s[3]!, `${a}.co`], "OUT:L");
  }),
  simd: ref((n) => {
    for (let i = 0; i < 4; i++) {
      const a = `IN:A${i}`;
      const b = `IN:B${i}`;
      const y = n.mux([n.adder(a, b, 4), n.gate("and", [a, b], 4), n.gate("or", [a, b], 4), n.gate("xor", [a, b], 4)], "IN:OP", 4);
      n.wire(y, `OUT:Y${i}`);
    }
  }),
  fold: ref((n) => {
    n.wire(n.fold("IN:X"), "OUT:D");
  }),
  mul4: ref((n) => {
    n.wire(n.mul("IN:A", "IN:B"), "OUT:P");
  }),
  circle: ref((n) => {
    n.wire(n.circle("IN:X", "IN:Y"), "OUT:C");
  }),
  halfplane: ref((n) => {
    n.wire(n.leftEdge(n.split("IN:X", 4), n.split("IN:Y", 4)), "OUT:S");
  }),
  triangle: ref((n) => {
    n.wire(n.triangle("IN:X", "IN:Y"), "OUT:T");
  }),
  // scanner (an 8-bit counter: X low, Y high) → shader (checker, circle, triangle) → three choosers → Screen
  render: ref((n) => {
    const ctr = n.add("counter", { bits: 8 });
    n.wire("IN:CLK", `${ctr}.clk`);
    const q = n.split(`${ctr}.q`, 8);
    const x = n.merge(q.slice(0, 4));
    const y = n.merge(q.slice(4));
    const chk = n.gate("xor", [q[2]!, q[6]!]);
    const sun = n.circle(x, y);
    const pyramid = n.triangle(x, y);
    const k = (v: number) => n.k(v, 3);
    const sky = n.mux([k(0), k(1)], chk, 3);
    const lit = n.mux([sky, k(6)], sun, 3);
    const color = n.mux([lit, k(2)], pyramid, 3);
    n.wire(x, "SCR:x");
    n.wire(y, "SCR:y");
    n.wire(color, "SCR:c");
    n.wire("IN:CLK", "SCR:clk");
  }),
};

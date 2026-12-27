import { buildOrder } from "./hintSteps";
import { LIBRARY, partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import type { Level } from "./levels";
import { build } from "./netBuilder";
import { CPU_REFERENCES } from "./cpuSolutions";
import { SPEED_REFERENCES } from "./gpuSolutions";
import { SCREEN_ID } from "./levels";
import { ARC_REFERENCES } from "./blueprintArc";
import { SKETCHES } from "./sketches";
import { layoutSketch } from "./sketchLayout";

/**
 * Reference solutions, one per level. Tests run every one of them through the real checker,
 * so each level is known to be solvable. Small ones double as the hint ghost: rung 3 shows the
 * `partial` parts, rung 4 the whole circuit, drawn translucently between the level's pins.
 *
 * Wire ends: "IN:A" is the level input A, "OUT:Y" the output Y, "SCR:x" a pin of a frame level's
 * Screen, "key.pin" a reference part.
 * Parts sit in columns (`c`) at an absolute grid row (`y`), matching the level's pin rows.
 */

export interface RefPart {
  k: string;
  kind: string;
  props?: Part["props"];
  c: number;
  y: number;
}

export interface Reference {
  parts: RefPart[];
  wires: [string, string][];
  /** Parts shown by the partial ghost (wires into OUT are always left for the player). */
  partial?: string[];
  /** Whether it is small and plain enough to draw as a ghost. */
  ghost: boolean;
}

const nand = (k: string, c: number, y: number): RefPart => ({ k, kind: "nand", c, y });
const nor = (k: string, c: number, y: number): RefPart => ({ k, kind: "nor", c, y });

/** A 9-NAND full adder; `p` prefixes keys, inputs and outputs are wire ends. */
function fullAdder(p: string, a: string, b: string, cin: string, s: string, cout: string | null, c = 0) {
  const n = (x: string) => `${p}${x}`;
  const parts = ["1", "2", "3", "x", "4", "5", "6", "s", "c"].map((x, i) => nand(n(x), c + i, 0));
  const wires: [string, string][] = [
    [a, `${n("1")}.i0`], [b, `${n("1")}.i1`],
    [a, `${n("2")}.i0`], [`${n("1")}.o`, `${n("2")}.i1`],
    [b, `${n("3")}.i0`], [`${n("1")}.o`, `${n("3")}.i1`],
    [`${n("2")}.o`, `${n("x")}.i0`], [`${n("3")}.o`, `${n("x")}.i1`],
    [`${n("x")}.o`, `${n("4")}.i0`], [cin, `${n("4")}.i1`],
    [`${n("x")}.o`, `${n("5")}.i0`], [`${n("4")}.o`, `${n("5")}.i1`],
    [cin, `${n("6")}.i0`], [`${n("4")}.o`, `${n("6")}.i1`],
    [`${n("5")}.o`, `${n("s")}.i0`], [`${n("6")}.o`, `${n("s")}.i1`],
    [`${n("4")}.o`, `${n("c")}.i0`], [`${n("1")}.o`, `${n("c")}.i1`],
    [`${n("s")}.o`, s],
  ];
  if (cout) wires.push([`${n("c")}.o`, cout]);
  return { parts, wires };
}

/** A D latch from 4 NANDs (enable `e`), Q on `<p>q.o`. */
function dLatch(p: string, d: string, e: string, c = 0) {
  return {
    parts: [nand(`${p}a`, c, -5), nand(`${p}b`, c, 1), nand(`${p}q`, c + 1, -5), nand(`${p}n`, c + 1, 1)],
    wires: [
      [d, `${p}a.i0`], [e, `${p}a.i1`],
      [`${p}a.o`, `${p}b.i0`], [e, `${p}b.i1`],
      [`${p}a.o`, `${p}q.i0`], [`${p}n.o`, `${p}q.i1`],
      [`${p}b.o`, `${p}n.i0`], [`${p}q.o`, `${p}n.i1`],
    ] as [string, string][],
  };
}

const adder4 = (() => {
  const parts: RefPart[] = [
    { k: "sa", kind: "split", props: { bits: 4 }, c: 0, y: -6 },
    { k: "sb", kind: "split", props: { bits: 4 }, c: 0, y: 2 },
    { k: "m", kind: "merge", props: { bits: 4 }, c: 40, y: -4 },
    { k: "z", kind: "const", props: { bits: 1, value: 0 }, c: 0, y: 10 },
  ];
  const wires: [string, string][] = [["IN:A", "sa.i"], ["IN:B", "sb.i"], ["m.o", "OUT:S"]];
  for (let i = 0; i < 4; i++) {
    const fa = fullAdder(`f${i}`, `sa.b${i}`, `sb.b${i}`, i === 0 ? "z.o" : `f${i - 1}c.o`, `m.b${i}`, i === 3 ? "OUT:C" : null, 1 + i * 9);
    parts.push(...fa.parts);
    wires.push(...fa.wires);
  }
  return { parts, wires, ghost: false } satisfies Reference;
})();

const flipflop = (() => {
  const m = dLatch("m", "IN:D", "inv.o", 1);
  const s = dLatch("s", "mq.o", "IN:CLK", 3);
  return {
    parts: [nand("inv", 0, 4), ...m.parts, ...s.parts],
    wires: [["IN:CLK", "inv.i0"], ["IN:CLK", "inv.i1"], ...m.wires, ...s.wires, ["sq.o", "OUT:Q"]] as [string, string][],
    ghost: false,
  } satisfies Reference;
})();

const dlatch = (() => {
  const l = dLatch("", "IN:D", "IN:E");
  return { parts: l.parts, wires: [...l.wires, ["q.o", "OUT:Q"]] as [string, string][], partial: ["a", "b"], ghost: true } satisfies Reference;
})();

/** References for the campaign levels added after the first 23. */
const CAMPAIGN: Record<string, Reference> = {
  /* ---- Logic from NAND ---- */
  and3: build((n) => {
    const g = n.at(0, -4).nand("IN:A", "IN:B", "g");
    const a = n.at(1, -4).not(g, "a");
    const h = n.at(2, -1).nand(a, "IN:C", "h");
    n.wire(n.at(3, -1).not(h, "y"), "OUT:Y");
  }, true, ["g", "a"]),
  nor: build((n) => {
    const a = n.at(0, -5).not("IN:A", "a");
    const b = n.at(0, 1).not("IN:B", "b");
    const g = n.at(1, -2).nand(a, b, "g");
    n.wire(n.at(2, -2).not(g, "y"), "OUT:Y");
  }, true, ["a", "b", "g"]),
  mirror: build((n) => {
    const a = n.at(0, -5).nor("IN:A", "IN:A", "a");
    const b = n.at(0, 1).nor("IN:B", "IN:B", "b");
    n.wire(n.at(1, -2).nor(a, b, "y"), "OUT:Y");
  }, true, ["a", "b"]),
  xnor: build((n) => {
    const m = n.at(0, -2).nand("IN:A", "IN:B", "m");
    const a = n.at(1, -5).nand("IN:A", m, "a");
    const b = n.at(1, 1).nand(m, "IN:B", "b");
    const x = n.at(2, -2).nand(a, b, "x");
    n.wire(n.at(3, -2).not(x, "y"), "OUT:Y");
  }, true, ["m", "a", "b", "x"]),
  parity: build((n) => {
    const [x0, x1, x2, x3] = n.split("IN:X", 4);
    n.wire(n.xor(n.xor(x0!, x1!), n.xor(x2!, x3!)), "OUT:P");
  }),
  majority: build((n) => {
    const ab = n.at(0, -6).nand("IN:A", "IN:B", "ab");
    const ac = n.at(0, -1).nand("IN:A", "IN:C", "ac");
    const bc = n.at(0, 4).nand("IN:B", "IN:C", "bc");
    const t = n.at(1, -4).nand(ab, ac, "t");
    const u = n.at(2, -4).not(t, "u");
    n.wire(n.at(3, -1).nand(u, bc, "y"), "OUT:Y");
  }, true, ["ab", "ac", "bc"]),
  sop: build((n) => {
    const na = n.at(0, -6).not("IN:A", "na");
    const nc = n.at(0, 4).not("IN:C", "nc");
    const p = n.at(1, -4).nand(na, "IN:C", "p");
    const q = n.at(1, 1).nand("IN:B", nc, "q");
    n.wire(n.at(2, -2).nand(p, q, "y"), "OUT:Y");
  }, true, ["na", "nc", "p"]),
  mux4: build((n) => {
    n.merge(n.muxBus(n.split("IN:A", 4), n.split("IN:B", 4), "IN:S"), "OUT:Y");
  }),
  demux: build((n) => {
    const ns = n.at(0, 2).not("IN:S", "ns");
    const a = n.at(1, -5).nand("IN:D", ns, "a");
    const b = n.at(1, 1).nand("IN:D", "IN:S", "b");
    n.wire(n.at(2, -5).not(a, "y0"), "OUT:Y0");
    n.wire(n.at(2, 1).not(b, "y1"), "OUT:Y1");
  }, true, ["ns", "a", "y0"]),
  encoder: build((n) => {
    const a = n.at(0, -8).not("IN:I3", "a");
    const b = n.at(0, -3).not("IN:I2", "b");
    n.wire(n.at(1, -6).nand(a, b, "y1"), "OUT:Y1");
    const c = n.at(1, 0).nand(b, "IN:I1", "c");
    n.wire(n.at(2, -1).nand(a, c, "y0"), "OUT:Y0");
  }, true, ["a", "b", "y1"]),

  /* ---- Arithmetic ---- */
  inc4: build((n) => {
    const [y, c] = n.inc(n.split("IN:X", 4));
    n.merge(y, "OUT:Y");
    n.wire(c, "OUT:C");
  }),
  addc4: build((n) => {
    const [s, c] = n.addBus(n.split("IN:A", 4), n.split("IN:B", 4), "IN:Cin");
    n.merge(s, "OUT:S");
    n.wire(c, "OUT:Cout");
  }),
  adder8: build((n) => {
    const [s, c] = n.addBus(n.split("IN:A", 8), n.split("IN:B", 8), n.konst(0));
    n.merge(s, "OUT:S");
    n.wire(c, "OUT:C");
  }),
  negate: build((n) => {
    const [y] = n.inc(n.split("IN:X", 4).map((x) => n.not(x)));
    n.merge(y, "OUT:Y");
  }),
  sub4: build((n) => {
    const [d] = n.addBus(n.split("IN:A", 4), n.split("IN:B", 4).map((x) => n.not(x)), n.konst(1));
    n.merge(d, "OUT:D");
  }),
  eq4: build((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const e = a.map((x, i) => n.xnor(x, b[i]!));
    n.wire(n.and(n.and(e[0]!, e[1]!), n.and(e[2]!, e[3]!)), "OUT:E");
  }),
  lt4: build((n) => {
    const [, c] = n.addBus(n.split("IN:A", 4), n.split("IN:B", 4).map((x) => n.not(x)), n.konst(1));
    n.wire(n.not(c), "OUT:L");
  }),
  shift1: build((n) => {
    const x = n.split("IN:X", 4);
    const z = n.konst(0);
    n.merge(n.muxBus([z, x[0]!, x[1]!, x[2]!], [x[1]!, x[2]!, x[3]!, z], "IN:R"), "OUT:Y");
  }),
  barrel: build((n) => {
    const x = n.split("IN:X", 4);
    const [s0, s1] = n.split("IN:N", 2);
    const z = n.konst(0);
    const one = n.muxBus(x, [z, x[0]!, x[1]!, x[2]!], s0!);
    n.merge(n.muxBus(one, [z, z, one[0]!, one[1]!], s1!), "OUT:Y");
  }),
  mul2: build((n) => {
    const [a0, a1] = n.split("IN:A", 2);
    const [b0, b1] = n.split("IN:B", 2);
    const p0 = n.and(a0!, b0!);
    const [p1, c1] = n.half(n.and(a1!, b0!), n.and(a0!, b1!));
    const [p2, p3] = n.half(n.and(a1!, b1!), c1);
    n.merge([p0, p1, p2, p3], "OUT:P");
  }),
  flags: build((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const [s, c] = n.addBus(a, b, n.konst(0));
    n.merge(s, "OUT:S");
    n.wire(c, "OUT:C");
    n.wire(n.nor4(n.or(s[0]!, s[1]!), n.or(s[2]!, s[3]!)), "OUT:Z");
    n.wire(s[3]!, "OUT:N");
    n.wire(n.and(n.xnor(a[3]!, b[3]!), n.xor(a[3]!, s[3]!)), "OUT:V");
  }),
  lts4: build((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    a[3] = n.not(a[3]!);
    b[3] = n.not(b[3]!);
    const [, c] = n.addBus(a, b.map((x) => n.not(x)), n.konst(1));
    n.wire(n.not(c), "OUT:L");
  }),

  /* ---- Memory ---- */
  dff2: build((n) => {
    const f0 = n.at(0, -3).dff("IN:CLK", "f0");
    const f1 = n.at(1, -3).dff("IN:CLK", "f1");
    n.wire("IN:D", f0.d);
    n.wire(f0.q, f1.d);
    n.wire(f1.q, "OUT:Q");
  }, true, ["f0"]),
  shift4: build((n) => {
    const fs = [0, 1, 2, 3].map((i) => n.at(i, -3).dff("IN:CLK", `f${i}`));
    n.wire("IN:D", fs[0]!.d);
    for (let i = 1; i < 4; i++) n.wire(fs[i - 1]!.q, fs[i]!.d);
    n.at(4, -4);
    n.merge(fs.map((f) => f.q), "OUT:Q");
  }, true, ["f0", "f1"]),
  reg4: build((n) => {
    n.merge(n.reg(n.split("IN:D", 4), "IN:LD", "IN:CLK"), "OUT:Q");
  }),
  counter4: build((n) => {
    const ffs = [0, 1, 2, 3].map(() => n.dff("IN:CLK"));
    const q = ffs.map((f) => f.q);
    const [up] = n.inc(q);
    const ld = n.muxBus(up, n.split("IN:D", 4), "IN:LD");
    const nr = n.not("IN:R");
    ld.forEach((x, i) => n.wire(n.and(x, nr), ffs[i]!.d));
    n.merge(q, "OUT:Q");
  }),
  pick4: build((n) => {
    const words = ["X0", "X1", "X2", "X3"].map((x) => n.split(`IN:${x}`, 4));
    const [s0, s1] = n.split("IN:S", 2);
    n.merge(n.pick(words, s0!, s1!), "OUT:Y");
  }),
  ram4: build((n) => {
    const [a0, a1] = n.split("IN:A", 2);
    const d = n.split("IN:D", 4);
    const lines = n.dec(a1!, a0!).map((l) => n.and(l, "IN:WE"));
    const words = lines.map((ld) => n.reg(d, ld, "IN:CLK"));
    n.merge(n.pick(words, a0!, a1!), "OUT:Q");
  }),
  regfile: build((n) => {
    const [w0, w1] = n.split("IN:WA", 2);
    const d = n.split("IN:WD", 4);
    const lines = n.dec(w1!, w0!).map((l) => n.and(l, "IN:WE"));
    const words = lines.map((ld) => n.reg(d, ld, "IN:CLK"));
    const [a0, a1] = n.split("IN:RA", 2);
    const [b0, b1] = n.split("IN:RB", 2);
    n.merge(n.pick(words, a0!, a1!), "OUT:A");
    n.merge(n.pick(words, b0!, b1!), "OUT:B");
  }),
  rom: build((n) => {
    const r = n.at(0, -3).add("rom", { bits: 6, addr: 3, data: "00 01 04 09 10 19 24 31" }, "r");
    n.wire("IN:X", `${r}.a`);
    n.wire(`${r}.q`, "OUT:Y");
  }, true),

  /* ---- State machines ---- */
  edge: build((n) => {
    const s = n.at(0, 2).dff("IN:CLK", "s");
    n.wire("IN:B", s.d);
    const g = n.at(1, -4).nand("IN:B", s.qn, "g");
    n.wire(n.at(2, -4).not(g, "p"), "OUT:P");
  }, true, ["s"]),
  detect: build((n) => {
    const s0 = n.at(0, 1).dff("IN:CLK", "s0");
    const s1 = n.at(1, 5).dff("IN:CLK", "s1");
    n.wire("IN:B", s0.d);
    n.wire(s0.q, s1.d);
    const g = n.at(2, -4).nand("IN:B", s0.qn, "g");
    const h = n.at(3, -4).not(g, "h");
    const k = n.at(4, -2).nand(h, s1.q, "k");
    n.wire(n.at(5, -2).not(k, "y"), "OUT:Y");
  }, true, ["s0", "s1"]),
  debounce: build((n) => {
    const s = n.at(0, 3).dff("IN:CLK", "s");
    const y = n.at(5, -2).dff("IN:CLK", "f");
    n.wire("IN:B", s.d);
    const ab = n.at(1, -8).nand("IN:B", s.q, "ab");
    const ac = n.at(1, -3).nand("IN:B", y.q, "ac");
    const bc = n.at(1, 2).nand(s.q, y.q, "bc");
    const t = n.at(2, -6).nand(ab, ac, "t");
    const u = n.at(3, -6).not(t, "u");
    n.wire(n.at(4, -3).nand(u, bc, "m"), y.d);
    n.wire(y.q, "OUT:Y");
  }, true, ["s"]),
  traffic: build((n) => {
    const q0 = n.dff("IN:CLK");
    const q1 = n.dff("IN:CLK");
    const nr = n.not("IN:RST");
    n.wire(n.and(nr, q0.qn), q0.d);
    n.wire(n.and(nr, n.xor(q1.q, q0.q)), q1.d);
    n.wire(q1.qn, "OUT:G");
    n.wire(n.and(q1.q, q0.qn), "OUT:A");
    n.wire(n.and(q1.q, q0.q), "OUT:R");
  }),
  vending: build((n) => {
    const q0 = n.dff("IN:CLK");
    const q1 = n.dff("IN:CLK");
    const idle = n.nor4("IN:N", "IN:D");
    const coin = n.not(idle);
    const zero = n.and(q1.qn, q0.qn);
    n.wire(n.sop(zero, "IN:N", q0.q, idle), q0.d);
    const first = n.sop(zero, "IN:D", q0.q, "IN:N");
    n.wire(n.nand(n.not(first), n.nand(q1.q, idle)), q1.d);
    n.wire(n.sop(q1.q, coin, q0.q, "IN:D"), "OUT:V");
    n.wire(n.and(q1.q, "IN:D"), "OUT:C");
  }),
  lock: build((n) => {
    const [k0, k1] = n.split("IN:K", 2);
    const q0 = n.dff("IN:P");
    const q1 = n.dff("IN:P");
    const o = n.dff("IN:P");
    const match = n.and(n.xor(k1!, q0.q), n.xor(k0!, q1.qn));
    n.wire(n.and(match, q0.qn), q0.d);
    n.wire(n.and(match, n.xor(q1.q, q0.q)), q1.d);
    n.wire(n.or(o.q, n.and(n.and(match, q1.q), q0.q)), o.d);
    n.wire(o.q, "OUT:U");
  }),
};

export const REFERENCES: Record<string, Reference> = {
  wire: { parts: [], wires: [["IN:A", "OUT:Y"]], ghost: true },
  not: { parts: [nand("n", 0, -2)], wires: [["IN:A", "n.i0"], ["IN:A", "n.i1"], ["n.o", "OUT:Y"]], partial: ["n"], ghost: true },
  and: {
    parts: [nand("g", 0, -2), nand("n", 1, -2)],
    wires: [["IN:A", "g.i0"], ["IN:B", "g.i1"], ["g.o", "n.i0"], ["g.o", "n.i1"], ["n.o", "OUT:Y"]],
    partial: ["g"],
    ghost: true,
  },
  or: {
    parts: [nand("a", 0, -5), nand("b", 0, 1), nand("g", 1, -2)],
    wires: [["IN:A", "a.i0"], ["IN:A", "a.i1"], ["IN:B", "b.i0"], ["IN:B", "b.i1"], ["a.o", "g.i0"], ["b.o", "g.i1"], ["g.o", "OUT:Y"]],
    partial: ["a", "b"],
    ghost: true,
  },
  anotb: {
    parts: [nand("nb", 0, 1), nand("g", 1, -3), nand("n", 2, -3)],
    wires: [["IN:B", "nb.i0"], ["IN:B", "nb.i1"], ["IN:A", "g.i0"], ["nb.o", "g.i1"], ["g.o", "n.i0"], ["g.o", "n.i1"], ["n.o", "OUT:Y"]],
    partial: ["nb"],
    ghost: true,
  },
  xor: {
    parts: [nand("m", 0, -2), nand("a", 1, -5), nand("b", 1, 1), nand("g", 2, -2)],
    wires: [["IN:A", "m.i0"], ["IN:B", "m.i1"], ["IN:A", "a.i0"], ["m.o", "a.i1"], ["m.o", "b.i0"], ["IN:B", "b.i1"], ["a.o", "g.i0"], ["b.o", "g.i1"], ["g.o", "OUT:Y"]],
    ghost: true,
  },
  gate: {
    parts: [nand("g", 0, -2), nand("n", 1, -2)],
    wires: [["IN:A", "g.i0"], ["IN:S", "g.i1"], ["g.o", "n.i0"], ["g.o", "n.i1"], ["n.o", "OUT:Y"]],
    partial: ["g"],
    ghost: true,
  },
  mux: {
    parts: [nand("ns", 0, 3), nand("a", 1, -5), nand("b", 1, 1), nand("g", 2, -2)],
    wires: [["IN:S", "ns.i0"], ["IN:S", "ns.i1"], ["IN:A", "a.i0"], ["ns.o", "a.i1"], ["IN:B", "b.i0"], ["IN:S", "b.i1"], ["a.o", "g.i0"], ["b.o", "g.i1"], ["g.o", "OUT:Y"]],
    partial: ["ns", "a"],
    ghost: true,
  },
  dec1: { parts: [nand("n", 0, -4)], wires: [["IN:A", "n.i0"], ["IN:A", "n.i1"], ["n.o", "OUT:Y0"], ["IN:A", "OUT:Y1"]], partial: ["n"], ghost: true },
  dec2: {
    parts: [nand("n1", 0, -6), nand("n0", 0, 2), ...[0, 1, 2, 3].flatMap((i) => [nand(`g${i}`, 1, -8 + i * 4), nand(`i${i}`, 2, -8 + i * 4)])],
    wires: [
      ["IN:A1", "n1.i0"], ["IN:A1", "n1.i1"], ["IN:A0", "n0.i0"], ["IN:A0", "n0.i1"],
      ["n1.o", "g0.i0"], ["n0.o", "g0.i1"],
      ["n1.o", "g1.i0"], ["IN:A0", "g1.i1"],
      ["IN:A1", "g2.i0"], ["n0.o", "g2.i1"],
      ["IN:A1", "g3.i0"], ["IN:A0", "g3.i1"],
      ...[0, 1, 2, 3].flatMap((i): [string, string][] => [[`g${i}.o`, `i${i}.i0`], [`g${i}.o`, `i${i}.i1`], [`i${i}.o`, `OUT:Y${i}`]]),
    ],
    partial: ["n1", "n0", "g0", "i0"],
    ghost: true,
  },
  half: {
    parts: [nand("m", 0, -2), nand("a", 1, -5), nand("b", 1, 1), nand("s", 2, -5), nand("c", 2, 1)],
    wires: [["IN:A", "m.i0"], ["IN:B", "m.i1"], ["IN:A", "a.i0"], ["m.o", "a.i1"], ["m.o", "b.i0"], ["IN:B", "b.i1"], ["a.o", "s.i0"], ["b.o", "s.i1"], ["m.o", "c.i0"], ["m.o", "c.i1"], ["s.o", "OUT:S"], ["c.o", "OUT:C"]],
    partial: ["m", "c"],
    ghost: true,
  },
  full: { ...fullAdder("", "IN:A", "IN:B", "IN:Cin", "OUT:S", "OUT:Cout"), ghost: false },
  adder4,
  ...ARC_REFERENCES,
  norlatch: {
    parts: [nor("qn", 0, -4), nor("q", 1, 1)],
    wires: [["IN:S", "qn.i0"], ["q.o", "qn.i1"], ["IN:R", "q.i0"], ["qn.o", "q.i1"], ["q.o", "OUT:Q"]],
    partial: ["q"],
    ghost: true,
  },
  latch: {
    parts: [nand("ns", 0, -5), nand("nr", 0, 1), nand("q", 1, -5), nand("qn", 1, 1)],
    wires: [["IN:S", "ns.i0"], ["IN:S", "ns.i1"], ["IN:R", "nr.i0"], ["IN:R", "nr.i1"], ["ns.o", "q.i0"], ["qn.o", "q.i1"], ["nr.o", "qn.i0"], ["q.o", "qn.i1"], ["q.o", "OUT:Q"]],
    partial: ["ns", "nr"],
    ghost: true,
  },
  dlatch,
  flipflop,
  reg1: {
    parts: [{ k: "m", kind: "mux", c: 0, y: -2 }, { k: "f", kind: "dff", c: 1, y: -2 }],
    wires: [["f.q", "m.d0"], ["IN:D", "m.d1"], ["IN:LD", "m.s"], ["m.o", "f.d"], ["IN:CLK", "f.clk"], ["f.q", "OUT:Q"]],
    ghost: false,
  },
  toggle: {
    parts: [nor("n", 0, -2), { k: "f", kind: "dff", c: 1, y: -2 }],
    wires: [["f.q", "n.i0"], ["IN:R", "n.i1"], ["n.o", "f.d"], ["IN:CLK", "f.clk"], ["f.q", "OUT:Q"]],
    ghost: false,
  },
  counter: {
    parts: [
      { k: "f0", kind: "dff", c: 2, y: 2 },
      { k: "f1", kind: "dff", c: 2, y: -6 },
      nor("n0", 1, 2),
      { k: "x", kind: "xor", c: 0, y: -6 },
      { k: "nr", kind: "not", c: 0, y: 0 },
      { k: "a", kind: "and", c: 1, y: -6 },
    ],
    wires: [
      ["f0.q", "n0.i0"], ["IN:R", "n0.i1"], ["n0.o", "f0.d"],
      ["f1.q", "x.i0"], ["f0.q", "x.i1"], ["IN:R", "nr.i0"], ["x.o", "a.i0"], ["nr.o", "a.i1"], ["a.o", "f1.d"],
      ["IN:CLK", "f0.clk"], ["IN:CLK", "f1.clk"],
      ["f1.q", "OUT:Q1"], ["f0.q", "OUT:Q0"],
    ],
    ghost: false,
  },
  checker: {
    parts: [{ k: "sx", kind: "split", props: { bits: 4 }, c: 0, y: -6 }, { k: "sy", kind: "split", props: { bits: 4 }, c: 0, y: 1 }, { k: "x", kind: "xor", c: 1, y: -2 }],
    wires: [["IN:X", "sx.i"], ["IN:Y", "sy.i"], ["sx.b2", "x.i0"], ["sy.b2", "x.i1"], ["x.o", "OUT:C"]],
    partial: ["sx", "sy"],
    ghost: true,
  },
  blend: {
    parts: [{ k: "a", kind: "add", props: { bits: 4 }, c: 0, y: -3 }, { k: "s", kind: "split", props: { bits: 4 }, c: 1, y: -4 }, { k: "m", kind: "merge", props: { bits: 4 }, c: 2, y: -3 }],
    wires: [["IN:A", "a.a"], ["IN:B", "a.b"], ["a.s", "s.i"], ["s.b1", "m.b0"], ["s.b2", "m.b1"], ["s.b3", "m.b2"], ["a.co", "m.b3"], ["m.o", "OUT:M"]],
    partial: ["a", "s"],
    ghost: true,
  },
  alu: {
    parts: [
      { k: "sum", kind: "add", props: { bits: 4 }, c: 0, y: -12 },
      { k: "and", kind: "and", props: { bits: 4 }, c: 0, y: -6 },
      { k: "or", kind: "or", props: { bits: 4 }, c: 0, y: -1 },
      { k: "xor", kind: "xor", props: { bits: 4 }, c: 0, y: 4 },
      { k: "mux", kind: "mux", props: { bits: 4, sel: 2 }, c: 1, y: -6 },
    ],
    wires: [
      ["IN:A", "sum.a"], ["IN:B", "sum.b"],
      ...["and", "or", "xor"].flatMap((g): [string, string][] => [["IN:A", `${g}.i0`], ["IN:B", `${g}.i1`]]),
      ["sum.s", "mux.d0"], ["and.o", "mux.d1"], ["or.o", "mux.d2"], ["xor.o", "mux.d3"], ["IN:OP", "mux.s"], ["mux.o", "OUT:Y"],
    ],
    partial: ["sum", "and", "or", "xor"],
    ghost: true,
  },
  ...CAMPAIGN,
  ...CPU_REFERENCES,
  ...SPEED_REFERENCES,
};

/** What the hint draws: a sketch in the player's own chips when there is one, else the reference itself. */
export const hintFor = (levelId: string): Reference | undefined => SKETCHES[levelId] ?? REFERENCES[levelId];

/** Which rung (0-based) shows which ghost, if any. */
export function ghostModeFor(levelId: string, rung: number): "partial" | "full" | null {
  const ref = hintFor(levelId);
  if (!ref?.ghost) return null;
  if (rung >= 3) return "full";
  if (rung === 2 && ref.partial?.length) return "partial";
  return null;
}

const COL = 7;

/**
 * Concrete parts and wires for a reference inside a level circuit: columns are centred between
 * the level's input and output pins. `prefix` keeps ids apart from the player's own parts.
 */
/** Grid cells the reference circuit (the hint ghost) needs between a level's pins, or null without one. */
export function referenceWidth(levelId: string): number | null {
  const ref = REFERENCES[levelId];
  if (!ref) return null;
  if (!ref.parts.length) return 0;
  return (Math.max(...ref.parts.map((p) => p.c + 1)) - 1) * COL + 5;
}

export function placeReference(level: Level, circuit: Circuit, project: Project, mode: "partial" | "full", prefix = "ghost_ref_"): { parts: Part[]; wires: Wire[] } {
  return place(REFERENCES[level.id], level, circuit, project, mode, prefix);
}

/** Parts the player took from a picture hint carry its key, so the picture can line up with them. The CPU's board travels from puzzle to puzzle, so the key names its puzzle too. */
const hintPart = (level: Level) => `hint_${level.id}_`;

/** Same part, same settings: a player's own AND does the picture's AND's job. */
const setup = (p: Part) => JSON.stringify([p.kind, ...Object.entries({ ...(LIBRARY[p.kind]?.defaults ?? {}), ...p.props }).sort(([a], [b]) => a.localeCompare(b))]);

/**
 * Which of the player's parts stand for which of the picture's. Twins (two XORs) are told apart by the
 * wires already on them, then by building order, left to right.
 */
function standIns(picture: { parts: Part[]; wires: Wire[] }, circuit: Circuit, own: Part[]): Map<string, string> {
  const onBoard = new Set(circuit.parts.map((p) => p.id));
  const stand = new Map<string, string>();
  const source = new Map(circuit.wires.map((w) => [`${w.to.part}.${w.to.pin}`, `${w.from.part}.${w.from.pin}`]));
  const open = picture.parts.filter((p) => !onBoard.has(p.id)).sort(buildOrder);
  const spare = [...own];
  const known = (id: string) => stand.get(id) ?? (onBoard.has(id) ? id : null);
  const score = (part: Part, mine: Part) => {
    let n = 0;
    for (const w of picture.wires) {
      if (w.from.part !== part.id && w.to.part !== part.id) continue;
      const from = w.from.part === part.id ? mine.id : known(w.from.part);
      const to = w.to.part === part.id ? mine.id : known(w.to.part);
      const drawn = to && source.get(`${to}.${w.to.pin}`);
      if (from && drawn) n += drawn === `${from}.${w.from.pin}` ? 1 : -1;
    }
    return n;
  };
  for (;;) {
    let best: { part: Part; mine: Part; n: number } | null = null;
    for (const part of open)
      for (const mine of spare) {
        if (setup(mine) !== setup(part)) continue;
        const n = score(part, mine);
        if (!best || n > best.n) best = { part, mine, n };
      }
    if (!best) return stand;
    stand.set(best.part.id, best.mine.id);
    open.splice(open.indexOf(best.part), 1);
    spare.splice(spare.indexOf(best.mine), 1);
  }
}

/**
 * The picture hint for a level, placed on the player's board. It follows what is already there,
 * parts taken from the hint and parts the player put down alike, and only shows what is missing.
 */
export function placeHint(level: Level, circuit: Circuit, project: Project, mode: "partial" | "full"): { parts: Part[]; wires: Wire[]; total: number } {
  const key = hintPart(level);
  const without = (skip: (p: Part) => boolean) => place(hintFor(level.id), level, { ...circuit, parts: circuit.parts.filter((p) => !skip(p)) }, project, mode, key);
  let fresh = without((p) => p.id.startsWith(key));
  const total = fresh.parts.length + fresh.wires.length;
  const real = new Map(circuit.parts.map((p) => [p.id, p]));
  const stand = standIns(fresh, circuit, circuit.parts.filter((p) => !p.id.startsWith(key) && !LIBRARY[p.kind]?.boundary && !p.locked));
  // Parts that already do a job must not push the picture out of their way.
  const used = new Set(stand.values());
  if (used.size) fresh = without((p) => p.id.startsWith(key) || used.has(p.id));
  const id = (part: string) => stand.get(part) ?? part;
  const anchor = fresh.parts.find((p) => real.has(p.id));
  const dx = anchor ? real.get(anchor.id)!.x - anchor.x : 0;
  const dy = anchor ? real.get(anchor.id)!.y - anchor.y : 0;
  const done = new Set(circuit.wires.map((w) => `${w.to.part}.${w.to.pin}`));
  return {
    total,
    parts: fresh.parts.filter((p) => !real.has(id(p.id))).map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
    wires: fresh.wires
      .map((w) => ({ ...w, id: `ghost_${w.id}`, from: { ...w.from, part: id(w.from.part) }, to: { ...w.to, part: id(w.to.part) } }))
      .filter((w) => !done.has(`${w.to.part}.${w.to.pin}`)),
  };
}

/** The hint's parts that can really be placed: everything but chips the player hasn't earned. */
export const placeableHint = (parts: Part[], project: Project) => parts.filter((p) => p.kind !== "chip" || !!project.circuits[String(p.props.circuit)]);

/** Grid cells the picture hint needs between the pins, or null for puzzles whose reference already fits. */
export function sketchWidth(level: Level, project: Project): number | null {
  const ref = SKETCHES[level.id];
  return ref ? layoutSketch(ref, project, level.inputs.map((i) => i.label), level.outputs.map((o) => o.label)).w : null;
}

function place(ref: Reference | undefined, level: Level, circuit: Circuit, project: Project, mode: "partial" | "full", prefix: string): { parts: Part[]; wires: Wire[] } {
  if (!ref) return { parts: [], wires: [] };
  const sketch = ref === SKETCHES[level.id] ? layoutSketch(ref, project, level.inputs.map((i) => i.label), level.outputs.map((o) => o.label)) : null;
  const io = (label: string, dir: "input" | "output") => circuit.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);
  const ins = level.inputs.map((i) => io(i.label, "input")).filter((p): p is Part => !!p);
  const outs = level.outputs.map((o) => io(o.label, "output")).filter((p): p is Part => !!p);
  const left = ins.length ? Math.max(...ins.map((p) => p.x + partGeom(p, project).w)) : -6;
  const screen = circuit.parts.find((p) => p.id === SCREEN_ID);
  const right = outs.length ? Math.min(...outs.map((p) => p.x)) : screen ? screen.x : 8;
  const cols = Math.max(1, ...ref.parts.map((p) => p.c + 1));
  const width = sketch ? sketch.w : (cols - 1) * COL + 5;
  const x0 = Math.round((left + right) / 2 - width / 2);

  const keep = mode === "full" ? null : new Set(ref.partial ?? []);
  const id = (k: string) => `${prefix}${k}`;
  let parts: Part[] = ref.parts
    .filter((p) => !keep || keep.has(p.k))
    .map((p) => ({ id: id(p.k), kind: p.kind, x: x0 + (sketch ? sketch.at.get(p.k)!.x : p.c * COL), y: sketch ? sketch.at.get(p.k)!.y - Math.round(sketch.h / 2) : p.y, rot: 0, props: { ...(LIBRARY[p.kind]?.defaults ?? {}), ...(p.props ?? {}) } }));
  // Never draw the ghost on top of the board's pins or the player's own parts: if they're in the way, show it just below.
  const box = (p: Part) => {
    const g = partGeom(p, project);
    return { x0: p.x, y0: p.y, x1: p.x + g.w, y1: p.y + g.h };
  };
  const mine = circuit.parts.map(box);
  const ghostBoxes = parts.map(box);
  const hit = ghostBoxes.some((g) => mine.some((m) => g.x0 < m.x1 + 1 && m.x0 < g.x1 + 1 && g.y0 < m.y1 + 1 && m.y0 < g.y1 + 1));
  if (hit && ghostBoxes.length) {
    const floor = Math.max(...mine.map((b) => b.y1));
    const dy = floor + 2 - Math.min(...ghostBoxes.map((g) => g.y0));
    parts = parts.map((p) => ({ ...p, y: p.y + dy }));
  }
  const end = (s: string) => {
    if (s.startsWith("IN:")) {
      const p = io(s.slice(3), "input");
      return p ? { part: p.id, pin: "o" } : null;
    }
    if (s.startsWith("OUT:")) {
      const p = io(s.slice(4), "output");
      return p ? { part: p.id, pin: "i" } : null;
    }
    if (s.startsWith("SCR:")) return circuit.parts.some((p) => p.id === SCREEN_ID) ? { part: SCREEN_ID, pin: s.slice(4) } : null;
    const [k, pin] = s.split(".");
    if (keep && !keep.has(k!)) return null;
    return { part: id(k!), pin: pin! };
  };
  const wires: Wire[] = [];
  ref.wires.forEach(([a, b], i) => {
    if (keep && b.startsWith("OUT:")) return;
    const from = end(a);
    const to = end(b);
    if (from && to) wires.push({ id: `${prefix}w${i}`, from, to });
  });
  return { parts, wires };
}

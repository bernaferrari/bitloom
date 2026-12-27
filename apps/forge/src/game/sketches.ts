import { Words } from "./cpuSolutions";
import { SPEED_REFERENCES } from "./gpuSolutions";
import { R2 } from "./gpuLevels";
import type { Reference } from "./solutions";

/**
 * Picture hints for the bigger puzzles. A reference solution counts NANDs, so drawing it would bury the
 * idea under forty gates. A sketch says the same thing with the chips the player has already earned:
 * a 4-bit adder is four Full Adders in a chain. Positions come from sketchLayout.ts, and tests run
 * every sketch through the real checker.
 *
 * `n.pause()` marks where rung 3 stops; rung 4 draws the rest.
 */
class Sketch extends Words {
  shown: number | null = null;
  pause() {
    this.shown = this.parts.length;
  }
  /** An earned chip. Returns a function that names one of its output pins. */
  chip(level: string, ins: Record<string, string>) {
    const k = this.add("chip", { circuit: `lvl_${level}` });
    for (const [label, from] of Object.entries(ins)) this.wire(from, `${k}.io_${label}`);
    return (out: string) => `${k}.io_${out}`;
  }
  two(level: string, a: string, b: string) {
    return this.chip(level, { A: a, B: b })("Y");
  }
  flip(a: string) {
    return this.chip("not", { A: a })("Y");
  }
  choose(a: string, b: string, s: string) {
    return this.chip("mux4", { A: a, B: b, S: s })("Y");
  }
  /** Four flip-flops side by side, fed by a bus. */
  store4(d: string[], clk: string) {
    return d.map((x) => {
      const f = this.dff(clk);
      this.wire(x, f.d);
      return f.q;
    });
  }
}

const draw = (f: (n: Sketch) => void): Reference => {
  const n = new Sketch();
  f(n);
  return { parts: n.parts, wires: n.wires, ghost: true, ...(n.shown ? { partial: n.parts.slice(0, n.shown).map((p) => p.k) } : {}) };
};

/** A reference that already uses word-wide parts, drawn as it is; rung 3 stops after `shown` parts. */
const reuse = (ref: Reference, shown: number): Reference => ({ ...ref, ghost: true, partial: ref.parts.slice(0, shown).map((p) => p.k) });

/** Fields of a Mini-Beta instruction. */
function fields(n: Sketch) {
  const b = n.split("IN:INSTR", 16);
  return { op: n.merge(b.slice(12)), rc: n.merge(b.slice(10, 12)), ra: n.merge(b.slice(8, 10)), lit: n.merge(b.slice(0, 8)), rb: () => n.merge(b.slice(0, 2)) };
}

type Stage = "breath" | "loops" | "memio" | "full";
const STAGES: Stage[] = ["breath", "loops", "memio", "full"];

/** The datapath from the four chips of chapter 6. Each stage pauses at what the player already has. */
function cpu(stage: Stage) {
  const at = (s: Stage) => STAGES.indexOf(stage) >= STAGES.indexOf(s);
  return draw((n) => {
    const f = fields(n);
    const ctl = n.chip("decode", { OP: f.op });
    const regs = n.chip("regfile8", {
      WA: f.rc, RA: f.ra, WE: ctl("WERF"), CLK: "IN:CLK",
      RB: at("full") ? n.mux([f.rb(), f.rc], ctl("RA2SEL"), 2) : f.rc,
    });
    const alu = n.chip("alu8", {
      A: regs("A"),
      B: at("full") ? n.mux([regs("B"), f.lit], ctl("BSEL"), 8) : f.lit,
      FN: at("full") ? ctl("ALUFN") : n.k(0, 4),
    });
    if (stage === "breath") n.pause();
    const pc = n.chip("pc8", { RST: "IN:RST", CLK: "IN:CLK", LIT: f.lit, RA: regs("A") });
    const pcKey = pc("").split(".")[0]!;
    const regKey = regs("").split(".")[0]!;
    const back = (from: string) => n.wire(from, `${regKey}.io_WD`);
    n.wire(pc("PC"), "OUT:PC");
    n.wire(regs("B"), "OUT:OUT");
    if (stage === "loops") n.pause();

    if (at("loops")) {
      const zero = n.cmp(regs("A"), n.k(0, 8)).eq;
      const take = n.gate("or", [n.gate("and", [ctl("BEQ"), zero]), n.gate("and", [ctl("BNE"), n.inv(zero)])]);
      n.wire(n.merge([take, at("full") ? ctl("JMP") : n.k(0, 1)]), `${pcKey}.io_PCSEL`);
    } else n.wire(n.k(0, 2), `${pcKey}.io_PCSEL`);
    if (at("memio")) n.pause();

    if (at("memio")) {
      const isOut = n.cmp(alu("Y"), n.k(255, 8)).eq;
      const isIn = n.cmp(alu("Y"), n.k(254, 8)).eq;
      const load = n.split(ctl("WDSEL"), 2)[1]!;
      n.wire(n.gate("and", [ctl("MWR"), isOut]), "OUT:OUTEN");
      n.wire(n.gate("and", [load, isIn]), "OUT:INRD");
      const ram = n.add("ram", { bits: 8, addr: 8 });
      n.wire(alu("Y"), `${ram}.a`);
      n.wire(regs("B"), `${ram}.d`);
      n.wire(n.gate("and", [ctl("MWR"), n.inv(isOut)]), `${ram}.we`);
      n.wire("IN:CLK", `${ram}.clk`);
      const seen = n.mux([`${ram}.q`, "IN:IN"], isIn, 8);
      back(n.mux([alu("Y"), pc("PC1"), seen, n.k(0, 8)], ctl("WDSEL"), 8));
    } else {
      n.wire(ctl("MWR"), "OUT:OUTEN");
      back(at("loops") ? n.mux([alu("Y"), pc("PC1"), n.k(0, 8), n.k(0, 8)], ctl("WDSEL"), 8) : alu("Y"));
    }
  });
}

/** Registers written through a decoder: shared by the RAM and the register file. */
function words(n: Sketch, address: string, data: string) {
  const [a0, a1] = n.split(address, 2);
  const line = n.chip("dec2", { A1: a1!, A0: a0! });
  return [0, 1, 2, 3].map((i) => {
    const r = n.chip("reg4", { D: data, LD: n.two("and", line(`Y${i}`), "IN:WE"), CLK: "IN:CLK" })("Q");
    if (i === 0) n.pause();
    return r;
  });
}
const port = (n: Sketch, w: string[], s: string) => n.chip("pick4", { X0: w[0]!, X1: w[1]!, X2: w[2]!, X3: w[3]!, S: s })("Y");

export const SKETCHES: Record<string, Reference> = {
  /* ---- Logic from NAND ---- */
  parity: draw((n) => {
    const [x0, x1, x2, x3] = n.split("IN:X", 4);
    const low = n.two("xor", x0!, x1!);
    const high = n.two("xor", x2!, x3!);
    n.pause();
    n.wire(n.two("xor", low, high), "OUT:P");
  }),
  mux4: draw((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const y = a.map((x, i) => {
      const o = n.chip("mux", { A: x, B: b[i]!, S: "IN:S" })("Y");
      if (i === 0) n.pause();
      return o;
    });
    n.merge(y, "OUT:Y");
  }),

  /* ---- Arithmetic ---- */
  full: draw((n) => {
    const one = n.chip("half", { A: "IN:A", B: "IN:B" });
    const two = n.chip("half", { A: one("S"), B: "IN:Cin" });
    n.pause();
    n.wire(two("S"), "OUT:S");
    n.wire(n.two("or", one("C"), two("C")), "OUT:Cout");
  }),
  adder4: draw((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    let c = n.konst(0);
    const s = a.map((x, i) => {
      const fa = n.chip("full", { A: x, B: b[i]!, Cin: c });
      if (i === 1) n.pause();
      c = fa("Cout");
      return fa("S");
    });
    n.merge(s, "OUT:S");
    n.wire(c, "OUT:C");
  }),
  inc4: draw((n) => {
    const x = n.split("IN:X", 4);
    const y = [n.flip(x[0]!)];
    let c = x[0]!;
    for (let i = 1; i < 4; i++) {
      const h = n.chip("half", { A: x[i]!, B: c });
      if (i === 1) n.pause();
      y.push(h("S"));
      c = h("C");
    }
    n.merge(y, "OUT:Y");
    n.wire(c, "OUT:C");
  }),
  addc4: draw((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    let c = "IN:Cin";
    const s = a.map((x, i) => {
      const fa = n.chip("full", { A: x, B: b[i]!, Cin: c });
      if (i === 1) n.pause();
      c = fa("Cout");
      return fa("S");
    });
    n.merge(s, "OUT:S");
    n.wire(c, "OUT:Cout");
  }),
  adder8: draw((n) => {
    const a = n.split("IN:A", 8);
    const b = n.split("IN:B", 8);
    const low = n.chip("adder4", { A: n.merge(a.slice(0, 4)), B: n.merge(b.slice(0, 4)) });
    n.pause();
    const high = n.chip("addc4", { A: n.merge(a.slice(4)), B: n.merge(b.slice(4)), Cin: low("C") });
    n.merge([...n.split(low("S"), 4), ...n.split(high("S"), 4)], "OUT:S");
    n.wire(high("Cout"), "OUT:C");
  }),
  negate: draw((n) => {
    const flipped = n.merge(n.split("IN:X", 4).map((x) => n.flip(x)));
    n.pause();
    n.wire(n.chip("inc4", { X: flipped })("Y"), "OUT:Y");
  }),
  sub4: draw((n) => {
    const notB = n.merge(n.split("IN:B", 4).map((x) => n.flip(x)));
    n.pause();
    n.wire(n.chip("addc4", { A: "IN:A", B: notB, Cin: n.konst(1) })("S"), "OUT:D");
  }),
  eq4: draw((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const e = a.map((x, i) => n.two("xnor", x, b[i]!));
    n.pause();
    n.wire(n.two("and", n.two("and", e[0]!, e[1]!), n.two("and", e[2]!, e[3]!)), "OUT:E");
  }),
  lt4: draw((n) => {
    const notB = n.merge(n.split("IN:B", 4).map((x) => n.flip(x)));
    const sub = n.chip("addc4", { A: "IN:A", B: notB, Cin: n.konst(1) });
    n.pause();
    n.wire(n.flip(sub("Cout")), "OUT:L");
  }),
  shift1: draw((n) => {
    const x = n.split("IN:X", 4);
    const z = n.konst(0);
    const left = n.merge([z, x[0]!, x[1]!, x[2]!]);
    const right = n.merge([x[1]!, x[2]!, x[3]!, z]);
    n.pause();
    n.wire(n.choose(left, right, "IN:R"), "OUT:Y");
  }),
  barrel: draw((n) => {
    const by = n.split("IN:N", 2);
    const z = n.konst(0);
    const x = n.split("IN:X", 4);
    const one = n.choose("IN:X", n.merge([z, x[0]!, x[1]!, x[2]!]), by[0]!);
    n.pause();
    const o = n.split(one, 4);
    n.wire(n.choose(one, n.merge([z, z, o[0]!, o[1]!]), by[1]!), "OUT:Y");
  }),
  mul2: draw((n) => {
    const [a0, a1] = n.split("IN:A", 2);
    const [b0, b1] = n.split("IN:B", 2);
    const p0 = n.two("and", a0!, b0!);
    const x = n.two("and", a1!, b0!);
    const y = n.two("and", a0!, b1!);
    const z = n.two("and", a1!, b1!);
    n.pause();
    const h1 = n.chip("half", { A: x, B: y });
    const h2 = n.chip("half", { A: z, B: h1("C") });
    n.merge([p0, h1("S"), h2("S"), h2("C")], "OUT:P");
  }),
  flags: draw((n) => {
    const add = n.chip("adder4", { A: "IN:A", B: "IN:B" });
    const s = n.split(add("S"), 4);
    n.wire(add("S"), "OUT:S");
    n.wire(add("C"), "OUT:C");
    n.wire(n.two("nor", n.two("or", s[0]!, s[1]!), n.two("or", s[2]!, s[3]!)), "OUT:Z");
    n.pause();
    n.wire(s[3]!, "OUT:N");
    const a3 = n.split("IN:A", 4)[3]!;
    const b3 = n.split("IN:B", 4)[3]!;
    n.wire(n.two("and", n.two("xnor", a3, b3), n.two("xor", a3, s[3]!)), "OUT:V");
  }),
  lts4: draw((n) => {
    const a = n.split("IN:A", 4);
    const b = n.split("IN:B", 4);
    const am = n.merge([a[0]!, a[1]!, a[2]!, n.flip(a[3]!)]);
    const bm = n.merge([b[0]!, b[1]!, b[2]!, n.flip(b[3]!)]);
    n.pause();
    n.wire(n.chip("lt4", { A: am, B: bm })("L"), "OUT:L");
  }),

  /* ---- Memory ---- */
  flipflop: draw((n) => {
    const master = n.chip("dlatch", { D: "IN:D", E: n.flip("IN:CLK") })("Q");
    n.pause();
    n.wire(n.chip("dlatch", { D: master, E: "IN:CLK" })("Q"), "OUT:Q");
  }),
  reg1: draw((n) => {
    const m = n.add("chip", { circuit: "lvl_mux" });
    n.wire("IN:D", `${m}.io_B`);
    n.wire("IN:LD", `${m}.io_S`);
    n.pause();
    const q = n.chip("flipflop", { D: `${m}.io_Y`, CLK: "IN:CLK" })("Q");
    n.wire(q, `${m}.io_A`);
    n.wire(q, "OUT:Q");
  }),
  toggle: draw((n) => {
    const f = n.add("chip", { circuit: "lvl_flipflop" });
    n.wire("IN:CLK", `${f}.io_CLK`);
    const flipped = n.flip(`${f}.io_Q`);
    n.pause();
    n.wire(n.two("and", flipped, n.flip("IN:R")), `${f}.io_D`);
    n.wire(`${f}.io_Q`, "OUT:Q");
  }),
  counter: draw((n) => {
    const f0 = n.add("chip", { circuit: "lvl_flipflop" });
    const f1 = n.add("chip", { circuit: "lvl_flipflop" });
    n.wire("IN:CLK", `${f0}.io_CLK`);
    n.wire("IN:CLK", `${f1}.io_CLK`);
    const d0 = n.flip(`${f0}.io_Q`);
    const d1 = n.two("xor", `${f1}.io_Q`, `${f0}.io_Q`);
    n.pause();
    const run = n.flip("IN:R");
    n.wire(n.two("and", d0, run), `${f0}.io_D`);
    n.wire(n.two("and", d1, run), `${f1}.io_D`);
    n.wire(`${f1}.io_Q`, "OUT:Q1");
    n.wire(`${f0}.io_Q`, "OUT:Q0");
  }),
  reg4: draw((n) => {
    const m = n.add("chip", { circuit: "lvl_mux4" });
    n.wire("IN:D", `${m}.io_B`);
    n.wire("IN:LD", `${m}.io_S`);
    const d = n.split(`${m}.io_Y`, 4);
    n.pause();
    const q = n.merge(n.store4(d, "IN:CLK"));
    n.wire(q, `${m}.io_A`);
    n.wire(q, "OUT:Q");
  }),
  counter4: draw((n) => {
    const up = n.add("chip", { circuit: "lvl_inc4" });
    const next = n.choose(`${up}.io_Y`, "IN:D", "IN:LD");
    n.pause();
    const d = n.split(n.choose(next, n.k(0, 4), "IN:R"), 4);
    const q = n.merge(n.store4(d, "IN:CLK"));
    n.wire(q, `${up}.io_X`);
    n.wire(q, "OUT:Q");
  }),
  pick4: draw((n) => {
    const [s0, s1] = n.split("IN:S", 2);
    const low = n.choose("IN:X0", "IN:X1", s0!);
    const high = n.choose("IN:X2", "IN:X3", s0!);
    n.pause();
    n.wire(n.choose(low, high, s1!), "OUT:Y");
  }),
  ram4: draw((n) => n.wire(port(n, words(n, "IN:A", "IN:D"), "IN:A"), "OUT:Q")),
  regfile: draw((n) => {
    const w = words(n, "IN:WA", "IN:WD");
    n.wire(port(n, w, "IN:RA"), "OUT:A");
    n.wire(port(n, w, "IN:RB"), "OUT:B");
  }),

  /* ---- State machines ---- */
  traffic: draw((n) => {
    const q0 = n.dff("IN:CLK");
    const q1 = n.dff("IN:CLK");
    const run = n.flip("IN:RST");
    n.wire(n.two("and", run, q0.qn), q0.d);
    n.wire(n.two("and", run, n.two("xor", q1.q, q0.q)), q1.d);
    n.pause();
    n.wire(q1.qn, "OUT:G");
    n.wire(n.two("and", q1.q, q0.qn), "OUT:A");
    n.wire(n.two("and", q1.q, q0.q), "OUT:R");
  }),
  vending: draw((n) => {
    const five = n.dff("IN:CLK");
    const ten = n.dff("IN:CLK");
    const idle = n.two("nor", "IN:N", "IN:D");
    const zero = n.two("nor", five.q, ten.q);
    n.wire(n.two("or", n.two("and", zero, "IN:N"), n.two("and", five.q, idle)), five.d);
    n.wire(n.two("or", n.two("or", n.two("and", zero, "IN:D"), n.two("and", five.q, "IN:N")), n.two("and", ten.q, idle)), ten.d);
    n.pause();
    n.wire(n.two("or", n.two("and", ten.q, n.flip(idle)), n.two("and", five.q, "IN:D")), "OUT:V");
    n.wire(n.two("and", ten.q, "IN:D"), "OUT:C");
  }),
  lock: draw((n) => {
    const [k0, k1] = n.split("IN:K", 2);
    const q0 = n.dff("IN:P");
    const q1 = n.dff("IN:P");
    const match = n.two("and", n.two("xor", k1!, q0.q), n.two("xor", k0!, q1.qn));
    n.pause();
    n.wire(n.two("and", match, q0.qn), q0.d);
    n.wire(n.two("and", match, n.two("xor", q1.q, q0.q)), q1.d);
    const open = n.dff("IN:P");
    n.wire(n.two("or", open.q, n.chip("and3", { A: match, B: q1.q, C: q0.q })("Y")), open.d);
    n.wire(open.q, "OUT:U");
  }),

  /* ---- Your own CPU ---- */
  decode: draw((n) => {
    const d = n.decoder("IN:OP", 4);
    const any = (...ops: number[]) => n.any(ops.map((o) => d[o]!));
    n.wire(any(8, 9, 10, 11), "OUT:BSEL");
    n.wire(n.inv(d[11]!), "OUT:WERF");
    n.pause();
    n.merge([any(1, 3, 5, 7), any(2, 3, 6, 7, 9), any(4, 5, 6, 7), d[15]!], "OUT:ALUFN");
    n.merge([any(12, 13, 14), d[10]!], "OUT:WDSEL");
    n.wire(d[11]!, "OUT:RA2SEL");
    n.wire(d[11]!, "OUT:MWR");
    n.wire(d[12]!, "OUT:BEQ");
    n.wire(d[13]!, "OUT:BNE");
    n.wire(d[14]!, "OUT:JMP");
  }),
  alu8: draw((n) => {
    const a = "IN:A", b = "IN:B";
    const f = n.split("IN:FN", 4);
    const zero = n.konst(0);
    const pad = (x: string) => n.merge([x, ...Array<string>(7).fill(zero)]);
    const sum = n.adder(a, b);
    const diff = n.adder(a, n.inv(b, 8), 8, n.konst(1));
    const logic = ["and", "or", "xor"].map((g) => n.gate(g, [a, b], 8));
    const c = n.cmp(a, b);
    const [eq, lt] = [pad(c.eq), pad(c.lt)];
    n.pause();
    const by = n.split(b, 8);
    const barrel = (dir: 1 | -1) => {
      let x = a;
      for (let k = 0; k < 3; k++) {
        const bits = n.split(x, 8);
        x = n.mux([x, n.merge(bits.map((_, i) => bits[i - dir * (1 << k)] ?? zero))], by[k]!, 8);
      }
      return x;
    };
    const low = n.mux([sum, diff, ...logic, eq, lt, barrel(1)], n.merge(f.slice(0, 3)), 8);
    n.wire(n.mux([low, barrel(-1)], f[3]!, 8), "OUT:Y");
  }),
  regfile8: draw((n) => {
    const line = n.decoder("IN:WA", 2);
    const q = [0, 1, 2].map((i) => {
      const r = n.add("reg", { bits: 8 });
      n.wire("IN:WD", `${r}.d`);
      n.wire(n.gate("and", [line[i]!, "IN:WE"]), `${r}.en`);
      n.wire("IN:CLK", `${r}.clk`);
      return `${r}.q`;
    });
    n.pause();
    const zero = n.k(0, 8);
    n.wire(n.mux([...q, zero], "IN:RA", 8), "OUT:A");
    n.wire(n.mux([...q, zero], "IN:RB", 8), "OUT:B");
  }),
  pc8: draw((n) => {
    const r = n.add("reg", { bits: 8 });
    n.wire("IN:RST", `${r}.clr`);
    n.wire("IN:CLK", `${r}.clk`);
    const up = n.adder(`${r}.q`, n.k(1, 8));
    n.pause();
    n.wire(n.mux([up, "IN:LIT", "IN:RA", "IN:RA"], "IN:PCSEL", 8), `${r}.d`);
    n.wire(`${r}.q`, "OUT:PC");
    n.wire(up, "OUT:PC1");
  }),
  breath: cpu("breath"),
  loops: cpu("loops"),
  memio: cpu("memio"),
  minibeta: cpu("full"),

  /* ---- Making it fast ---- */
  carry4: reuse(SPEED_REFERENCES.carry4!, 10),
  cla4: reuse(SPEED_REFERENCES.cla4!, 10),
  pipe: reuse(SPEED_REFERENCES.pipe!, 3),
  pipe2: reuse(SPEED_REFERENCES.pipe2!, 6),
  cache: reuse(SPEED_REFERENCES.cache!, 6),
  predict: draw((n) => {
    const hi = n.dff("IN:CLK");
    const lo = n.dff("IN:CLK");
    n.wire(n.chip("majority", { A: "IN:T", B: hi.q, C: lo.q })("Y"), hi.d);
    n.pause();
    n.wire(n.chip("majority", { A: "IN:T", B: hi.q, C: lo.qn })("Y"), lo.d);
    n.wire(hi.q, "OUT:P");
  }),

  /* ---- Toward a GPU ---- */
  gradient: reuse(SPEED_REFERENCES.gradient!, 2),
  simd: draw((n) => {
    for (let i = 0; i < 4; i++) {
      n.wire(n.chip("alu", { A: `IN:A${i}`, B: `IN:B${i}`, OP: "IN:OP" })("Y"), `OUT:Y${i}`);
      if (i === 0) n.pause();
    }
  }),
  fold: reuse(SPEED_REFERENCES.fold!, 4),
  mul4: reuse(SPEED_REFERENCES.mul4!, 6),
  circle: draw((n) => {
    const zero = n.konst(0);
    const square = (axis: string) => {
      const d = n.merge([...n.split(n.chip("fold", { X: axis })("D"), 3), zero]);
      return n.chip("mul4", { A: d, B: d })("P");
    };
    const x2 = square("IN:X");
    n.pause();
    const y2 = square("IN:Y");
    n.wire(n.cmp(n.adder(x2, y2), n.k(R2, 8)).lt, "OUT:C");
  }),
  halfplane: reuse(SPEED_REFERENCES.halfplane!, 6),
  triangle: draw((n) => {
    const left = n.chip("halfplane", { X: "IN:X", Y: "IN:Y" })("S");
    const right = n.cmp(n.merge([n.konst(0), ...n.split("IN:X", 4)]), n.merge([...n.split("IN:Y", 4), n.konst(1)]), 5).lt;
    n.pause();
    const base = n.cmp("IN:Y", n.k(14, 4), 4).lt;
    n.wire(n.gate("and", [left, right, base]), "OUT:T");
  }),
  render: draw((n) => {
    const scan = n.add("counter", { bits: 8 });
    n.wire("IN:CLK", `${scan}.clk`);
    const q = n.split(`${scan}.q`, 8);
    const x = n.merge(q.slice(0, 4));
    const y = n.merge(q.slice(4));
    const sky = n.chip("checker", { X: x, Y: y })("C");
    const sun = n.chip("circle", { X: x, Y: y })("C");
    const pyramid = n.chip("triangle", { X: x, Y: y })("T");
    n.pause();
    const colour = (v: number) => n.k(v, 3);
    const back = n.mux([colour(0), colour(1)], sky, 3);
    n.wire(n.mux([n.mux([back, colour(6)], sun, 3), colour(2)], pyramid, 3), "SCR:c");
    n.wire(x, "SCR:x");
    n.wire(y, "SCR:y");
    n.wire("IN:CLK", "SCR:clk");
  }),
};

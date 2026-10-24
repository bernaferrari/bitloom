/**
 * Realistic stress designs for performance work. Pure data, no DOM: safe in vitest and in the
 * browser (the Playwright bench imports this module through Vite and calls loadProject).
 *
 * - cpu8Flat:   an 8-bit CPU built from gates and flip-flops, about 4k parts and 7k wires;
 * - cpu8Nested: the same logic, one module per chip (full adder, register bit, muxes, ALU, RAM …);
 * - adder32:    a full-adder chip stamped 32 times the way Repeat does it (Cout → Cin);
 * - memory64:   a 64 × 64 array of D flip-flops with an address decoder and read gates.
 *
 * Every design is built from one netlist description: a module is either expanded inline (flat) or
 * becomes a chip definition placed as one part (nested), so both CPUs compute the same thing.
 */
import { partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";

/** An output pin somewhere in the circuit being built. */
export interface Sig {
  part: string;
  pin: string;
}

interface ModuleDef {
  name: string;
  ins: string[];
  outs: string[];
  color?: string;
  body(b: Builder, ins: Sig[]): Sig[];
}

/** Builds one circuit. `nested` turns module calls into chip parts. */
class Builder {
  parts: Part[] = [];
  wires: Wire[] = [];
  /** Layout group of each part (module instance path). */
  group = new Map<string, string>();
  private n = 0;
  private path: string[] = [];
  constructor(
    readonly id: string,
    readonly lib: ChipLibrary | null,
  ) {}

  private nextId(prefix: string) {
    return `${prefix}${(this.n++).toString(36)}`;
  }

  part(kind: string, props: Part["props"] = {}, label?: string): string {
    const id = this.nextId(kind[0]!);
    this.parts.push({ id, kind, x: 0, y: 0, rot: 0, props, ...(label ? { label } : {}) });
    this.group.set(id, this.path.slice(0, 2).join("/") || "top");
    return id;
  }

  wire(src: Sig, part: string, pin: string) {
    this.wires.push({ id: `w${this.wires.length.toString(36)}`, from: src, to: { part, pin } });
  }

  gate(kind: string, ins: Sig[]): Sig {
    if (ins.length > 8) {
      // Wide gates become a tree of 8-input gates, as a person would draw them.
      const leaf = kind === "nor" ? "or" : kind === "nand" ? "and" : kind;
      const chunks: Sig[] = [];
      for (let i = 0; i < ins.length; i += 8) chunks.push(this.gate(leaf, ins.slice(i, i + 8)));
      return this.gate(kind, chunks);
    }
    if (ins.length === 1 && (kind === "and" || kind === "or")) return ins[0]!;
    const id = this.part(kind, kind === "not" || kind === "buf" ? {} : { inputs: ins.length });
    if (kind === "not" || kind === "buf") this.wire(ins[0]!, id, "i0");
    else ins.forEach((s, i) => this.wire(s, id, `i${i}`));
    return { part: id, pin: "o" };
  }
  not = (a: Sig) => this.gate("not", [a]);
  and = (...a: Sig[]) => this.gate("and", a);
  or = (...a: Sig[]) => this.gate("or", a);
  xor = (a: Sig, b: Sig) => this.gate("xor", [a, b]);

  /** A D flip-flop whose D is wired later (for feedback loops). */
  dffLater(clk: Sig): { q: Sig; d: (s: Sig) => void } {
    const id = this.part("dff");
    this.wire(clk, id, "clk");
    return { q: { part: id, pin: "q" }, d: (s) => this.wire(s, id, "d") };
  }

  input(label: string): Sig {
    return { part: this.part("switch", {}, label), pin: "o" };
  }
  output(s: Sig, label: string) {
    this.wire(s, this.part("led", {}, label), "i");
  }

  call(def: ModuleDef, ins: Sig[], tag = def.name): Sig[] {
    if (!this.lib) {
      this.path.push(tag);
      try {
        return def.body(this, ins);
      } finally {
        this.path.pop();
      }
    }
    const cid = this.lib.define(def);
    this.path.push(tag);
    const id = this.part("chip", { circuit: cid }, tag.length <= 10 ? tag : undefined);
    this.path.pop();
    const boundary = this.lib.boundary.get(cid)!;
    ins.forEach((s, i) => this.wire(s, id, boundary.ins[i]!));
    return boundary.outs.map((pin) => ({ part: id, pin }));
  }

  circuit(name: string, extra: Partial<Circuit> = {}): Circuit {
    return { id: this.id, name, parts: this.parts, wires: this.wires, notes: [], ...extra };
  }
}

/** Chip definitions created on demand by nested builds (one per module). */
class ChipLibrary {
  circuits: Record<string, Circuit> = {};
  boundary = new Map<string, { ins: string[]; outs: string[] }>();
  private byName = new Map<string, string>();
  define(def: ModuleDef): string {
    const known = this.byName.get(def.name);
    if (known) return known;
    const id = `chip_${def.name}`;
    const b = new Builder(id, this);
    const ins = def.ins.map((label) => b.input(label));
    const outs = def.body(b, ins);
    outs.forEach((s, i) => b.output(s, def.outs[i]!));
    // Boundary pins are ordered by position (chipBoundary sorts by y): lay out first, then read them back.
    const c = b.circuit(def.name, { isChip: true, color: def.color ?? "#60a5fa", glyph: def.name.slice(0, 4).toUpperCase() });
    this.circuits[id] = c;
    layoutCircuit(c, { circuits: this.circuits }, b.group, { pinsInOrder: true });
    const switches = c.parts.filter((p) => p.kind === "switch");
    const leds = c.parts.filter((p) => p.kind === "led");
    this.boundary.set(id, { ins: switches.map((p) => p.id), outs: leds.map((p) => p.id) });
    this.byName.set(def.name, id);
    return id;
  }
}

/* ---------- Modules (each is real logic) ---------- */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const names = (p: string, n: number) => range(n).map((i) => `${p}${i}`);

const MUX2: ModuleDef = {
  name: "Mux2",
  ins: ["S", "A", "B"],
  outs: ["Y"],
  body: (b, [s, a, c]) => [b.or(b.and(a!, b.not(s!)), b.and(c!, s!))],
};

const FULL_ADDER: ModuleDef = {
  name: "FullAdd",
  ins: ["A", "B", "Cin"],
  outs: ["S", "Cout"],
  color: "#2dd4bf",
  body: (b, [a, c, ci]) => {
    const x = b.xor(a!, c!);
    return [b.xor(x, ci!), b.or(b.and(a!, c!), b.and(x, ci!))];
  },
};

/** One stored bit: load D when WE is high, keep Q otherwise. */
const REG_BIT: ModuleDef = {
  name: "RegBit",
  ins: ["D", "WE", "CLK"],
  outs: ["Q"],
  color: "#f59e0b",
  body: (b, [d, we, clk]) => {
    const ff = b.dffLater(clk!);
    ff.d(b.call(MUX2, [we!, ff.q, d!])[0]!);
    return [ff.q];
  },
};

const regN = (n: number): ModuleDef => ({
  name: `Reg${n}`,
  ins: [...names("D", n), "WE", "CLK"],
  outs: names("Q", n),
  color: "#f59e0b",
  body: (b, ins) => range(n).map((i) => b.call(REG_BIT, [ins[i]!, ins[n]!, ins[n + 1]!], `bit${i}`)[0]!),
});

/** n select lines → 2ⁿ one-hot lines. */
const decoder = (n: number): ModuleDef => ({
  name: `Dec${n}`,
  ins: names("S", n),
  outs: names("Y", 1 << n),
  color: "#a3e635",
  body: (b, s) => {
    const ns = s.map((x) => b.not(x));
    return range(1 << n).map((v) => b.and(...range(n).map((k) => ((v >> k) & 1 ? s[k]! : ns[k]!))));
  },
});

/** Select one of `words` bits with a one-hot select bus (AND-OR read port). */
const selectBit = (words: number): ModuleDef => ({
  name: `Sel${words}`,
  ins: [...names("D", words), ...names("E", words)],
  outs: ["Y"],
  body: (b, ins) => [b.or(...range(words).map((i) => b.and(ins[i]!, ins[words + i]!)))],
});

const ADDER8: ModuleDef = {
  name: "Add8",
  ins: [...names("A", 8), ...names("B", 8), "Cin"],
  outs: [...names("S", 8), "Cout"],
  color: "#2dd4bf",
  body: (b, ins) => {
    let c = ins[16]!;
    const s: Sig[] = [];
    for (let i = 0; i < 8; i++) {
      const [sum, co] = b.call(FULL_ADDER, [ins[i]!, ins[8 + i]!, c], `fa${i}`);
      s.push(sum!);
      c = co!;
    }
    return [...s, c];
  },
};

/** 8-bit ALU: add, subtract, and, or, xor, pass B; zero and carry flags. */
const ALU8: ModuleDef = {
  name: "ALU8",
  ins: [...names("A", 8), ...names("B", 8), "Sub", "Op0", "Op1"],
  outs: [...names("Y", 8), "Z", "C"],
  color: "#ff6b9d",
  body: (b, ins) => {
    const A = ins.slice(0, 8);
    const B = ins.slice(8, 16);
    const [sub, op0, op1] = ins.slice(16) as [Sig, Sig, Sig];
    const Bx = B.map((x) => b.xor(x, sub));
    const sum = b.call(ADDER8, [...A, ...Bx, sub]);
    const dec = b.call(decoder(2), [op0, op1]);
    const Y = range(8).map((i) => {
      const options = [sum[i]!, b.and(A[i]!, B[i]!), b.or(A[i]!, B[i]!), b.xor(A[i]!, B[i]!)];
      return b.call(selectBit(4), [...options, ...dec], `y${i}`)[0]!;
    });
    return [...Y, b.not(b.or(...Y)), sum[8]!];
  },
};

/** 8 × 8 → 16-bit array multiplier: partial-product ANDs and rows of full adders. */
const MUL8: ModuleDef = {
  name: "Mul8",
  ins: [...names("A", 8), ...names("B", 8)],
  outs: names("P", 16),
  color: "#7c5cff",
  body: (b, ins) => {
    const A = ins.slice(0, 8);
    const B = ins.slice(8, 16);
    const zero = { part: b.part("const", { value: 0 }), pin: "o" };
    const out: Sig[] = [];
    let row = range(8).map((i) => b.and(A[i]!, B[0]!));
    out.push(row[0]!);
    for (let j = 1; j < 8; j++) {
      let carry: Sig = zero;
      const next: Sig[] = [];
      for (let i = 0; i < 8; i++) {
        const pp = b.and(A[i]!, B[j]!);
        const above = i < 7 ? row[i + 1]! : zero;
        const [s, c] = b.call(FULL_ADDER, [pp, above, carry], `r${j}c${i}`);
        next.push(s!);
        carry = c!;
      }
      next.push(carry);
      out.push(next[0]!);
      row = next;
    }
    out.push(...row.slice(1));
    return out.slice(0, 16);
  },
};

/** `words` × `bits` RAM from register bits: one write port, one read port. */
const ram = (words: number, bits: number, addrBits: number): ModuleDef => ({
  name: `Ram${words}x${bits}`,
  ins: [...names("A", addrBits), ...names("D", bits), "WE", "CLK"],
  outs: names("Q", bits),
  color: "#60a5fa",
  body: (b, ins) => {
    const addr = ins.slice(0, addrBits);
    const data = ins.slice(addrBits, addrBits + bits);
    const we = ins[addrBits + bits]!;
    const clk = ins[addrBits + bits + 1]!;
    const sel = b.call(decoder(addrBits), addr);
    const reg = regN(bits);
    const words_ = range(words).map((w) => b.call(reg, [...data, b.and(sel[w]!, we), clk], `word${w}`));
    return range(bits).map((i) => b.call(selectBit(words), [...words_.map((q) => q[i]!), ...sel], `rd${i}`)[0]!);
  },
});

/** Program counter: increment, or load a jump target. */
const PC8: ModuleDef = {
  name: "PC8",
  ins: [...names("J", 8), "Jump", "CLK"],
  outs: names("PC", 8),
  color: "#fb7185",
  body: (b, ins) => {
    const J = ins.slice(0, 8);
    const [jump, clk] = ins.slice(8) as [Sig, Sig];
    const ffs = range(8).map(() => b.dffLater(clk));
    let carry: Sig = { part: b.part("const", { value: 1 }), pin: "o" };
    for (let i = 0; i < 8; i++) {
      const q = ffs[i]!.q;
      const inc = b.xor(q, carry);
      carry = b.and(q, carry);
      ffs[i]!.d(b.call(MUX2, [jump, inc, J[i]!], `m${i}`)[0]!);
    }
    return ffs.map((f) => f.q);
  },
};

/** Register file: 8 × 8 bits, one write port, two read ports. */
const REGFILE: ModuleDef = {
  name: "RegFile",
  ins: [...names("W", 3), ...names("D", 8), "WE", ...names("RA", 3), ...names("RB", 3), "CLK"],
  outs: [...names("QA", 8), ...names("QB", 8)],
  color: "#f59e0b",
  body: (b, ins) => {
    const w = ins.slice(0, 3);
    const d = ins.slice(3, 11);
    const we = ins[11]!;
    const ra = ins.slice(12, 15);
    const rb = ins.slice(15, 18);
    const clk = ins[18]!;
    const ws = b.call(decoder(3), w, "wdec");
    const regs = range(8).map((r) => b.call(regN(8), [...d, b.and(ws[r]!, we), clk], `r${r}`));
    const port = (a: Sig[], tag: string) => {
      const sel = b.call(decoder(3), a, `${tag}dec`);
      return range(8).map((i) => b.call(selectBit(8), [...regs.map((q) => q[i]!), ...sel], `${tag}${i}`)[0]!);
    };
    return [...port(ra, "a"), ...port(rb, "b")];
  },
};

/** Opcode → control lines (one-hot decode plus OR planes). */
const CONTROL: ModuleDef = {
  name: "Control",
  ins: names("Op", 4),
  outs: ["RegWE", "Sub", "AluOp0", "AluOp1", "MemWE", "Jump", "UseMul"],
  color: "#a3e635",
  body: (b, op) => {
    const k = b.call(decoder(4), op);
    const any = (...i: number[]) => b.or(...i.map((x) => k[x]!));
    return [any(1, 2, 3, 4, 5, 6, 7, 9), any(2, 8), any(3, 5), any(4, 5), any(10), any(11, 12), any(6)];
  },
};

/**
 * The CPU: fetch from a 16 × 16 instruction RAM, decode, read two registers, compute (ALU or
 * multiplier), write back, store to a 16 × 8 data RAM, and jump. Every block is real logic.
 */
const CPU8: ModuleDef = {
  name: "CPU8",
  ins: ["CLK", "Prog", ...names("PD", 16), ...names("PA", 4)],
  outs: [...names("Acc", 8), ...names("PC", 8), "Z", "C"],
  body: (b, ins) => {
    const [clk, prog] = ins as [Sig, Sig];
    const progData = ins.slice(2, 18);
    const progAddr = ins.slice(18, 22);
    // Instruction word: [op:4][rd:3][ra:3][rb:3][imm:3] — PC low bits address the instruction RAM.
    // Loops (PC → fetch, write-back → registers) use placeholders that are rewired at the end.
    const later = (name: string, n: number) => range(n).map((i) => ({ part: `?${name}${i}`, pin: "o" }));
    const pcAddr = range(4).map((i) => b.call(MUX2, [prog, later("pc", 4)[i]!, progAddr[i]!], `pcsel${i}`)[0]!);
    const imem = b.call(ram(16, 16, 4), [...pcAddr, ...progData, prog, clk], "imem");
    const ir = b.call(regN(16), [...imem, { part: b.part("const", { value: 1 }), pin: "o" }, clk], "ir");
    const opcode = ir.slice(0, 4);
    const rd = ir.slice(4, 7);
    const ra = ir.slice(7, 10);
    const rb = ir.slice(10, 13);
    const ctl = b.call(CONTROL, opcode, "ctl");
    const [regWe, sub, op0, op1, memWe, jump, useMul] = ctl as [Sig, Sig, Sig, Sig, Sig, Sig, Sig];
    const regs = b.call(REGFILE, [...rd, ...later("wb", 8), regWe, ...ra, ...rb, clk], "regs");
    const qa = regs.slice(0, 8);
    const qb = regs.slice(8, 16);
    const alu = b.call(ALU8, [...qa, ...qb, sub, op0, op1], "alu");
    const mul = b.call(MUL8, [...qa, ...qb], "mul");
    const dmem = b.call(ram(16, 8, 4), [...qa.slice(0, 4), ...qb, memWe, clk], "dmem");
    const writeBack: Sig[] = [];
    for (let i = 0; i < 8; i++) {
      const fromAlu = b.call(MUX2, [useMul, alu[i]!, mul[i]!], `wbm${i}`)[0]!;
      writeBack.push(b.call(MUX2, [memWe, fromAlu, dmem[i]!], `wbd${i}`)[0]!);
    }
    const pc = b.call(PC8, [...qb, b.and(jump, alu[8]!), clk], "pc");
    const resolved = new Map<string, Sig>();
    pc.slice(0, 4).forEach((s, i) => resolved.set(`?pc${i}`, s));
    writeBack.forEach((s, i) => resolved.set(`?wb${i}`, s));
    for (const w of b.wires) if (w.from.part.startsWith("?")) w.from = resolved.get(w.from.part)!;
    return [...writeBack, ...pc, alu[8]!, alu[9]!];
  },
};

/* ---------- Layout: module blocks, columns by logic depth ---------- */

interface LayoutOptions {
  /** Chip definitions: inputs in one column on the left, outputs on the right, in pin order. */
  pinsInOrder?: boolean;
}

/** Place parts in blocks (one per module instance), columns by logic depth, like a tidy schematic. */
export function layoutCircuit(c: Circuit, project: Pick<Project, "circuits">, group: Map<string, string>, opts: LayoutOptions = {}) {
  const proj = project as Project;
  const byId = new Map(c.parts.map((p) => [p.id, p]));
  const drivers = new Map<string, string[]>();
  for (const w of c.wires) {
    const list = drivers.get(w.to.part);
    if (list) list.push(w.from.part);
    else drivers.set(w.to.part, [w.from.part]);
  }
  const level = new Map<string, number>();
  const onStack = new Set<string>();
  const depthOf = (id: string): number => {
    const known = level.get(id);
    if (known !== undefined) return known;
    const part = byId.get(id);
    if (!part || part.kind === "switch" || part.kind === "clock" || part.kind === "const") {
      level.set(id, 0);
      return 0;
    }
    if (onStack.has(id)) return 0;
    onStack.add(id);
    let d = 0;
    for (const from of drivers.get(id) ?? []) if (group.get(from) === group.get(id)) d = Math.max(d, depthOf(from) + 1);
    onStack.delete(id);
    level.set(id, d);
    return d;
  };
  const groups = new Map<string, Part[]>();
  for (const p of c.parts) {
    const g = opts.pinsInOrder && (p.kind === "switch" || p.kind === "led") ? `~${p.kind}` : (group.get(p.id) ?? "top");
    const list = groups.get(g);
    if (list) list.push(p);
    else groups.set(g, [p]);
  }
  const blocks: { name: string; w: number; h: number; place: (x: number, y: number) => void }[] = [];
  for (const [name, parts] of groups) {
    const cols = new Map<number, Part[]>();
    for (const p of parts) {
      const d = name.startsWith("~") ? 0 : depthOf(p.id);
      const list = cols.get(d);
      if (list) list.push(p);
      else cols.set(d, [p]);
    }
    const order = [...cols.keys()].sort((a, b) => a - b);
    let x = 0;
    let h = 0;
    const placed: { p: Part; x: number; y: number }[] = [];
    for (const d of order) {
      let y = 0;
      let w = 0;
      for (const p of cols.get(d)!) {
        const g = partGeom(p, proj);
        placed.push({ p, x, y });
        y += g.h + 2;
        w = Math.max(w, g.w);
      }
      h = Math.max(h, y);
      x += w + 8;
    }
    blocks.push({ name, w: x, h, place: (bx, by) => placed.forEach((q) => Object.assign(q.p, { x: bx + q.x, y: by + q.y })) });
  }
  if (opts.pinsInOrder) {
    const inputs = blocks.find((b) => b.name === "~switch");
    const outputs = blocks.find((b) => b.name === "~led");
    const body = blocks.filter((b) => !b.name.startsWith("~"));
    let x = inputs ? inputs.w + 4 : 0;
    let h = 0;
    for (const b of body) {
      b.place(x, 0);
      x += b.w + 6;
      h = Math.max(h, b.h);
    }
    inputs?.place(0, 0);
    outputs?.place(x, 0);
    return;
  }
  // Shelf packing, in creation order, about as wide as it is tall.
  const area = blocks.reduce((s, b) => s + (b.w + 10) * (b.h + 10), 0);
  const maxW = Math.max(60, Math.sqrt(area) * 1.4);
  let x = 0;
  let y = 0;
  let shelf = 0;
  for (const b of blocks) {
    if (x > 0 && x + b.w > maxW) {
      x = 0;
      y += shelf + 10;
      shelf = 0;
    }
    b.place(x, y);
    x += b.w + 10;
    shelf = Math.max(shelf, b.h);
  }
}

/* ---------- Designs ---------- */

function project(id: string, name: string, main: Circuit, chips: Record<string, Circuit> = {}): Project {
  return { id, name, main: main.id, circuits: { ...chips, [main.id]: main }, updatedAt: 0 };
}

function cpu(nested: boolean): Project {
  const lib = nested ? new ChipLibrary() : null;
  const b = new Builder("main", lib);
  const clk = { part: b.part("clock", {}, "CLK"), pin: "o" };
  const ins = [clk, b.input("Prog"), ...names("PD", 16).map((l) => b.input(l)), ...names("PA", 4).map((l) => b.input(l))];
  // The top level is always flat (its blocks are the modules); nested builds turn each block into chips.
  const outs = CPU8.body(b, ins);
  outs.forEach((s, i) => b.output(s, CPU8.outs[i]!));
  const main = b.circuit(nested ? "CPU (chips)" : "CPU (gates)");
  const circuits = lib?.circuits ?? {};
  layoutCircuit(main, { circuits: { ...circuits, main } }, b.group);
  return project(nested ? "perf-cpu-nested" : "perf-cpu-flat", main.name, main, circuits);
}

export const cpu8Flat = () => cpu(false);
export const cpu8Nested = () => cpu(true);

/** A full-adder chip stamped 32 times, Cout → Cin, exactly where Repeat puts the copies. */
export function adder32(): Project {
  const lib = new ChipLibrary();
  const fa = lib.define(FULL_ADDER);
  const project_ = { circuits: lib.circuits };
  const g = partGeom({ id: "", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: fa } }, project_ as Project);
  const step = g.h + 4; // repeatPart: room under each copy for its caption and the chain wire
  const parts: Part[] = [];
  const wires: Wire[] = [];
  const boundary = lib.boundary.get(fa)!;
  const [pa, pb, pci] = boundary.ins as [string, string, string];
  const [ps, pco] = boundary.outs as [string, string];
  const wire = (from: string, fp: string, to: string, tp: string) => wires.push({ id: `w${wires.length}`, from: { part: from, pin: fp }, to: { part: to, pin: tp } });
  parts.push({ id: "cin", kind: "switch", x: 0, y: -4, rot: 0, props: {}, label: "Cin" });
  for (let i = 0; i < 32; i++) {
    const y = i * step;
    parts.push({ id: `fa${i}`, kind: "chip", x: 20, y, rot: 0, props: { circuit: fa }, label: i ? `FA${i}` : "FA" });
    parts.push({ id: `a${i}`, kind: "switch", x: 0, y, rot: 0, props: {}, label: `A${i}` });
    parts.push({ id: `b${i}`, kind: "switch", x: 6, y: y + 3, rot: 0, props: {}, label: `B${i}` });
    parts.push({ id: `s${i}`, kind: "led", x: 20 + g.w + 8, y, rot: 0, props: {}, label: `S${i}` });
    wire(`a${i}`, "o", `fa${i}`, pa);
    wire(`b${i}`, "o", `fa${i}`, pb);
    if (i === 0) wire("cin", "o", "fa0", pci);
    else wire(`fa${i - 1}`, pco, `fa${i}`, pci);
    wire(`fa${i}`, ps, `s${i}`, "i");
  }
  parts.push({ id: "cout", kind: "led", x: 20 + g.w + 8, y: 32 * step, rot: 0, props: {}, label: "Cout" });
  wire("fa31", pco, "cout", "i");
  const main: Circuit = { id: "main", name: "32-bit adder", parts, wires, notes: [] };
  return project("perf-adder32", main.name, main, lib.circuits);
}

/** 64 words × 64 bits of D flip-flops: address decoder, gated word clocks, AND-OR read port. */
export function memory64(): Project {
  const b = new Builder("main", null);
  const placed = new Map<string, { x: number; y: number }>();
  const at = <T extends Sig>(s: T, x: number, y: number) => {
    placed.set(s.part, { x, y });
    return s;
  };
  const CELL_W = 18;
  const CELL_H = 8;
  const X0 = 44;
  const clk = at({ part: b.part("clock", {}, "CLK"), pin: "o" }, 0, -16);
  const we = at(b.input("WE"), 0, -12);
  const addr = names("A", 6).map((l, i) => at(b.input(l), 0, i * 3));
  const data = names("D", 64).map((l, c) => at(b.input(l), X0 + c * CELL_W - 8, -12));
  const inv = addr.map((a, i) => at(b.not(a), 7, i * 5));
  const sel = range(64).map((r) => at(b.and(...range(6).map((k) => ((r >> k) & 1 ? addr[k]! : inv[k]!))), 16, r * CELL_H));
  const reads: Sig[][] = [];
  for (let r = 0; r < 64; r++) {
    const wclk = at(b.and(sel[r]!, we, clk), 26, r * CELL_H);
    const rd: Sig[] = [];
    for (let c = 0; c < 64; c++) {
      const ff = b.dffLater(wclk);
      at(ff.q, X0 + c * CELL_W, r * CELL_H);
      ff.d(data[c]!);
      rd.push(at(b.and(ff.q, sel[r]!), X0 + c * CELL_W + 8, r * CELL_H));
    }
    reads.push(rd);
  }
  const base = 64 * CELL_H + 6;
  for (let c = 0; c < 64; c++) {
    const x = X0 + c * CELL_W;
    const leaves = range(8).map((k) => at(b.or(...range(8).map((j) => reads[k * 8 + j]![c]!)), x + (k % 2) * 7, base + Math.floor(k / 2) * 11));
    const root = at(b.or(...leaves), x + 3, base + 46);
    b.output(root, `Q${c}`);
    const led = b.parts[b.parts.length - 1]!;
    placed.set(led.id, { x: x + 4, y: base + 58 });
  }
  const main = b.circuit("64 × 64 memory");
  for (const p of main.parts) Object.assign(p, placed.get(p.id));
  return project("perf-memory64", main.name, main);
}

export interface DesignInfo {
  name: string;
  build: () => Project;
}

export const DESIGNS: DesignInfo[] = [
  { name: "cpu8-flat", build: cpu8Flat },
  { name: "cpu8-nested", build: cpu8Nested },
  { name: "adder32", build: adder32 },
  { name: "memory64", build: memory64 },
];

/** Total parts and wires once every chip is expanded (what the simulator really runs). */
export function flatSize(p: Project, id = p.main, seen: string[] = []): { parts: number; wires: number } {
  const c = p.circuits[id];
  if (!c || seen.includes(id)) return { parts: 0, wires: 0 };
  let parts = 0;
  let wires = c.wires.length;
  for (const part of c.parts) {
    if (part.kind === "chip") {
      const inner = flatSize(p, String(part.props.circuit), [...seen, id]);
      parts += inner.parts;
      wires += inner.wires;
    } else parts++;
  }
  return { parts, wires };
}

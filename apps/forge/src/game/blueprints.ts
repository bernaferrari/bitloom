import { chipBoundary, partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import { SEG, inputsFor, type Order } from "./hub";
import { CLK_ID, inId, outId } from "./hubsim";

/**
 * Blueprints: a suggested way to fill one hub lane for an order, built only from things the
 * player has already unlocked. Shown as a ghost on the canvas; one click builds it in every lane.
 *
 * Wires use symbolic ends: "IN:A" / "OUT:Y" are the lane's hub terminals, "key.pin" a template part.
 */

export interface TemplatePart {
  key: string;
  kind: string;
  props?: Part["props"];
  dx: number;
  dy: number;
}

export interface Blueprint {
  /** Where it comes from: one of your chips, or plain parts. */
  source: "chip" | "parts";
  name: string;
  parts: TemplatePart[];
  wires: [string, string][];
}

const chipMatches = (c: Circuit, o: Order) => {
  const b = chipBoundary(c);
  const norm = (xs: string[]) => [...xs].map((x) => x.toLowerCase()).sort().join(",");
  return norm(b.inputs.map((p) => p.label)) === norm(o.inputs.map((p) => p.label)) && norm(b.outputs.map((p) => p.label)) === norm(o.outputs.map((p) => p.label));
};

/** Plain-part recipes, in order of preference. Each lists the part kinds it needs. */
const RECIPES: Record<string, { needs: string[]; parts: TemplatePart[]; wires: [string, string][] }[]> = {
  copy: [{ needs: [], parts: [], wires: [["IN:A", "OUT:Y"]] }],
  invert: [
    { needs: ["not"], parts: [{ key: "n", kind: "not", dx: 0, dy: 0 }], wires: [["IN:A", "n.i0"], ["n.o", "OUT:Y"]] },
    { needs: ["nand"], parts: [{ key: "n", kind: "nand", dx: 0, dy: 0 }], wires: [["IN:A", "n.i0"], ["IN:A", "n.i1"], ["n.o", "OUT:Y"]] },
  ],
  and: [
    { needs: ["and"], parts: [{ key: "g", kind: "and", dx: 0, dy: 0 }], wires: [["IN:A", "g.i0"], ["IN:B", "g.i1"], ["g.o", "OUT:Y"]] },
    {
      needs: ["nand"],
      parts: [
        { key: "g", kind: "nand", dx: 0, dy: 0 },
        { key: "n", kind: "nand", dx: 8, dy: 0 },
      ],
      wires: [["IN:A", "g.i0"], ["IN:B", "g.i1"], ["g.o", "n.i0"], ["g.o", "n.i1"], ["n.o", "OUT:Y"]],
    },
  ],
  or: [
    { needs: ["or"], parts: [{ key: "g", kind: "or", dx: 0, dy: 0 }], wires: [["IN:A", "g.i0"], ["IN:B", "g.i1"], ["g.o", "OUT:Y"]] },
    {
      needs: ["nand"],
      parts: [
        { key: "a", kind: "nand", dx: 0, dy: -3 },
        { key: "b", kind: "nand", dx: 0, dy: 3 },
        { key: "g", kind: "nand", dx: 8, dy: 0 },
      ],
      wires: [["IN:A", "a.i0"], ["IN:A", "a.i1"], ["IN:B", "b.i0"], ["IN:B", "b.i1"], ["a.o", "g.i0"], ["b.o", "g.i1"], ["g.o", "OUT:Y"]],
    },
  ],
  xor: [
    { needs: ["xor"], parts: [{ key: "g", kind: "xor", dx: 0, dy: 0 }], wires: [["IN:A", "g.i0"], ["IN:B", "g.i1"], ["g.o", "OUT:Y"]] },
    {
      needs: ["nand"],
      parts: [
        { key: "m", kind: "nand", dx: 0, dy: 0 },
        { key: "a", kind: "nand", dx: 8, dy: -3 },
        { key: "b", kind: "nand", dx: 8, dy: 3 },
        { key: "g", kind: "nand", dx: 16, dy: 0 },
      ],
      wires: [["IN:A", "m.i0"], ["IN:B", "m.i1"], ["IN:A", "a.i0"], ["m.o", "a.i1"], ["IN:B", "b.i1"], ["m.o", "b.i0"], ["a.o", "g.i0"], ["b.o", "g.i1"], ["g.o", "OUT:Y"]],
    },
  ],
  mux: [{ needs: ["mux"], parts: [{ key: "m", kind: "mux", dx: 0, dy: 0 }], wires: [["IN:A", "m.d0"], ["IN:B", "m.d1"], ["IN:S", "m.s"], ["m.o", "OUT:Y"]] }],
  half: [
    {
      needs: ["xor", "and"],
      parts: [
        { key: "x", kind: "xor", dx: 0, dy: -2 },
        { key: "a", kind: "and", dx: 0, dy: 3 },
      ],
      wires: [["IN:A", "x.i0"], ["IN:B", "x.i1"], ["IN:A", "a.i0"], ["IN:B", "a.i1"], ["x.o", "OUT:S"], ["a.o", "OUT:C"]],
    },
  ],
  full: [
    {
      needs: ["xor", "and", "or"],
      parts: [
        { key: "x1", kind: "xor", dx: 0, dy: -4 },
        { key: "x2", kind: "xor", dx: 8, dy: -4 },
        { key: "a1", kind: "and", dx: 0, dy: 3 },
        { key: "a2", kind: "and", dx: 8, dy: 3 },
        { key: "o", kind: "or", dx: 16, dy: 3 },
      ],
      wires: [
        ["IN:A", "x1.i0"],
        ["IN:B", "x1.i1"],
        ["x1.o", "x2.i0"],
        ["IN:Cin", "x2.i1"],
        ["IN:A", "a1.i0"],
        ["IN:B", "a1.i1"],
        ["x1.o", "a2.i0"],
        ["IN:Cin", "a2.i1"],
        ["a1.o", "o.i0"],
        ["a2.o", "o.i1"],
        ["x2.o", "OUT:S"],
        ["o.o", "OUT:Cout"],
      ],
    },
  ],
  add4: [{ needs: ["add"], parts: [{ key: "s", kind: "add", props: { bits: 4 }, dx: 0, dy: 0 }], wires: [["IN:A", "s.a"], ["IN:B", "s.b"], ["s.s", "OUT:S"], ["s.co", "OUT:C"]] }],
  max: [
    {
      needs: ["cmp", "mux"],
      parts: [
        { key: "c", kind: "cmp", props: { bits: 4 }, dx: 0, dy: 0 },
        { key: "m", kind: "mux", props: { bits: 4, sel: 1 }, dx: 8, dy: -1 },
      ],
      wires: [["IN:A", "c.a"], ["IN:B", "c.b"], ["IN:A", "m.d0"], ["IN:B", "m.d1"], ["c.lt", "m.s"], ["m.o", "OUT:M"]],
    },
  ],
  blend: [
    {
      needs: ["add", "split", "merge"],
      parts: [
        { key: "s", kind: "add", props: { bits: 4 }, dx: 0, dy: 0 },
        { key: "p", kind: "split", props: { bits: 4 }, dx: 7, dy: -1 },
        { key: "m", kind: "merge", props: { bits: 4 }, dx: 12, dy: -1 },
      ],
      wires: [["IN:A", "s.a"], ["IN:B", "s.b"], ["s.s", "p.i"], ["p.b1", "m.b0"], ["p.b2", "m.b1"], ["p.b3", "m.b2"], ["s.co", "m.b3"], ["m.o", "OUT:M"]],
    },
  ],
  acc: [
    {
      needs: ["add", "reg"],
      parts: [
        { key: "s", kind: "add", props: { bits: 4 }, dx: 0, dy: 0 },
        { key: "r", kind: "reg", props: { bits: 4 }, dx: 8, dy: 0 },
      ],
      wires: [["IN:X", "s.a"], ["r.q", "s.b"], ["s.s", "r.d"], ["CLK", "r.clk"], ["IN:R", "r.clr"], ["r.q", "OUT:S"]],
    },
  ],
  detect: [
    {
      needs: ["reg", "not", "and"],
      parts: [
        { key: "r1", kind: "reg", props: { bits: 1 }, dx: 0, dy: -7 },
        { key: "r2", kind: "reg", props: { bits: 1 }, dx: 7, dy: -7 },
        { key: "r3", kind: "reg", props: { bits: 1 }, dx: 14, dy: -7 },
        { key: "n", kind: "not", dx: 14, dy: 1 },
        { key: "g", kind: "and", props: { inputs: 3 }, dx: 20, dy: 0 },
      ],
      wires: [
        ["IN:B", "r1.d"],
        ["r1.q", "r2.d"],
        ["r2.q", "r3.d"],
        ["CLK", "r1.clk"],
        ["CLK", "r2.clk"],
        ["CLK", "r3.clk"],
        ["IN:R", "r1.clr"],
        ["IN:R", "r2.clr"],
        ["IN:R", "r3.clr"],
        ["IN:B", "g.i0"],
        ["r2.q", "n.i0"],
        ["n.o", "g.i1"],
        ["r3.q", "g.i2"],
        ["g.o", "OUT:D"],
      ],
    },
  ],
  seg: [
    {
      needs: ["rom"],
      parts: [{ key: "m", kind: "rom", props: { bits: 7, addr: 4, data: SEG.map((x) => x.toString(16)).join(" ") }, dx: 0, dy: 0 }],
      wires: [["IN:D", "m.a"], ["m.q", "OUT:G"]],
    },
  ],
  alu: [
    {
      needs: ["add", "and", "or", "xor", "mux"],
      parts: [
        { key: "s", kind: "add", props: { bits: 4 }, dx: 0, dy: -9 },
        { key: "a", kind: "and", props: { bits: 4 }, dx: 0, dy: -2 },
        { key: "o", kind: "or", props: { bits: 4 }, dx: 0, dy: 3 },
        { key: "x", kind: "xor", props: { bits: 4 }, dx: 0, dy: 8 },
        { key: "m", kind: "mux", props: { bits: 4, sel: 2 }, dx: 9, dy: -4 },
      ],
      wires: [
        ["IN:A", "s.a"],
        ["IN:B", "s.b"],
        ["IN:A", "a.i0"],
        ["IN:B", "a.i1"],
        ["IN:A", "o.i0"],
        ["IN:B", "o.i1"],
        ["IN:A", "x.i0"],
        ["IN:B", "x.i1"],
        ["s.s", "m.d0"],
        ["a.o", "m.d1"],
        ["o.o", "m.d2"],
        ["x.o", "m.d3"],
        ["IN:OP", "m.s"],
        ["m.o", "OUT:Y"],
      ],
    },
  ],
  pc: [
    {
      needs: ["add", "reg", "mux", "const"],
      parts: [
        { key: "one", kind: "const", props: { bits: 4, value: 1 }, dx: 0, dy: 4 },
        { key: "inc", kind: "add", props: { bits: 4 }, dx: 3, dy: 0 },
        { key: "m", kind: "mux", props: { bits: 4, sel: 1 }, dx: 9, dy: 0 },
        { key: "r", kind: "reg", props: { bits: 4 }, dx: 15, dy: 0 },
      ],
      wires: [
        ["r.q", "inc.a"],
        ["one.o", "inc.b"],
        ["inc.s", "m.d0"],
        ["IN:T", "m.d1"],
        ["IN:J", "m.s"],
        ["m.o", "r.d"],
        ["CLK", "r.clk"],
        ["IN:R", "r.clr"],
        ["r.q", "OUT:PC"],
      ],
    },
  ],
  cpu: [
    {
      needs: ["add", "reg", "mux", "const", "decoder", "cmp", "and", "or", "not"],
      parts: [
        { key: "dec", kind: "decoder", props: { sel: 2 }, dx: 0, dy: -12 },
        { key: "en", kind: "or", dx: 6, dy: -14 },
        { key: "sum", kind: "add", props: { bits: 4 }, dx: 6, dy: -7 },
        { key: "am", kind: "mux", props: { bits: 4, sel: 1 }, dx: 12, dy: -9 },
        { key: "acc", kind: "reg", props: { bits: 4 }, dx: 18, dy: -9 },
        { key: "zero", kind: "const", props: { bits: 4, value: 0 }, dx: 0, dy: 2 },
        { key: "z", kind: "cmp", props: { bits: 4 }, dx: 4, dy: 1 },
        { key: "nz", kind: "not", dx: 9, dy: 1 },
        { key: "br", kind: "and", dx: 13, dy: 0 },
        { key: "take", kind: "or", dx: 17, dy: 0 },
        { key: "one", kind: "const", props: { bits: 4, value: 1 }, dx: 0, dy: 9 },
        { key: "inc", kind: "add", props: { bits: 4 }, dx: 4, dy: 6 },
        { key: "pm", kind: "mux", props: { bits: 4, sel: 1 }, dx: 12, dy: 6 },
        { key: "pc", kind: "reg", props: { bits: 4 }, dx: 18, dy: 6 },
      ],
      wires: [
        // decode
        ["IN:OP", "dec.s"],
        // ACC ← IMM (LDI) or ACC + IMM (ADDI)
        ["dec.o0", "en.i0"],
        ["dec.o1", "en.i1"],
        ["acc.q", "sum.a"],
        ["IN:IMM", "sum.b"],
        ["IN:IMM", "am.d0"],
        ["sum.s", "am.d1"],
        ["dec.o1", "am.s"],
        ["am.o", "acc.d"],
        ["en.o", "acc.en"],
        // branch: JMP always, BNZ when ACC ≠ 0
        ["acc.q", "z.a"],
        ["zero.o", "z.b"],
        ["z.eq", "nz.i0"],
        ["dec.o3", "br.i0"],
        ["nz.o", "br.i1"],
        ["dec.o2", "take.i0"],
        ["br.o", "take.i1"],
        // PC ← PC + 1 or IMM
        ["pc.q", "inc.a"],
        ["one.o", "inc.b"],
        ["inc.s", "pm.d0"],
        ["IN:IMM", "pm.d1"],
        ["take.o", "pm.s"],
        ["pm.o", "pc.d"],
        ["CLK", "acc.clk"],
        ["CLK", "pc.clk"],
        ["IN:R", "acc.clr"],
        ["IN:R", "pc.clr"],
        ["pc.q", "OUT:PC"],
        ["acc.q", "OUT:ACC"],
      ],
    },
  ],
  frame: [
    {
      needs: ["xor", "split", "merge"],
      parts: [
        { key: "x", kind: "xor", props: { bits: 4 }, dx: 0, dy: 0 },
        { key: "p", kind: "split", props: { bits: 4 }, dx: 7, dy: -1 },
        { key: "m", kind: "merge", props: { bits: 3 }, dx: 12, dy: -1 },
      ],
      wires: [["IN:X", "x.i0"], ["IN:Y", "x.i1"], ["x.o", "p.i"], ["p.b1", "m.b0"], ["p.b2", "m.b1"], ["p.b3", "m.b2"], ["m.o", "OUT:C"]],
    },
  ],
};

/** The best blueprint the player can build right now for this order, or null. */
export function blueprintFor(o: Order, project: Project, unlocked: Set<string>): Blueprint | null {
  // A chip only qualifies if it actually computes the order (AND and OR have the same pins!).
  const chip = Object.values(project.circuits).find((c) => c.isChip && chipMatches(c, o) && verifies(chipBlueprint(c, o), o, project));
  if (chip) return chipBlueprint(chip, o);
  const recipe = (RECIPES[o.id] ?? []).find((r) => r.needs.every((k) => unlocked.has(k)));
  if (!recipe) return null;
  return { source: "parts", name: recipe.parts.map((p) => p.kind.toUpperCase()).join(" + ") || "wire", parts: recipe.parts, wires: recipe.wires };
}

function chipBlueprint(chip: Circuit, o: Order): Blueprint {
  const b = chipBoundary(chip);
  const wires: [string, string][] = [];
  for (const p of b.inputs) wires.push([`IN:${o.inputs.find((i) => i.label.toLowerCase() === p.label.toLowerCase())!.label}`, `u.${p.partId}`]);
  for (const p of b.outputs) wires.push([`u.${p.partId}`, `OUT:${o.outputs.find((i) => i.label.toLowerCase() === p.label.toLowerCase())!.label}`]);
  return { source: "chip", name: chip.name, parts: [{ key: "u", kind: "chip", props: { circuit: chip.id }, dx: 0, dy: 0 }], wires };
}

function laneProject(bp: Blueprint, o: Order, project: Project) {
  const inst = instantiate(bp, 0, 0, 0, "bp_");
  const hub: Part[] = [
    ...o.inputs.map((io, i) => ({ id: inId(0, io.label), kind: io.bits > 1 ? "number" : "switch", x: -20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
    ...o.outputs.map((io, i) => ({ id: outId(0, io.label), kind: io.bits > 1 ? "probe" : "led", x: 20, y: i * 4, rot: 0 as const, props: (io.bits > 1 ? { bits: io.bits } : {}) as Part["props"] })),
  ];
  const p: Project = { ...project, main: "bp_main", circuits: { ...project.circuits, bp_main: { id: "bp_main", name: "bp", parts: [...hub, ...inst.parts], wires: inst.wires, notes: [] } } };
  const e = new Engine();
  e.compile(p, "bp_main");
  return e;
}

/** Does this blueprint really produce the order's outputs? */
export function verifies(bp: Blueprint, o: Order, project: Project, samples = 32) {
  const e = laneProject(bp, o, project);
  for (let k = 0; k < samples; k++) {
    const ins = inputsFor(o, k);
    o.inputs.forEach((io, i) => e.setInput(inId(0, io.label), ins[i]!));
    const want = o.fn(ins, k);
    for (let i = 0; i < o.outputs.length; i++) {
      const { v, u } = e.value(e.netAt(outId(0, o.outputs[i]!.label), "i", "in"), o.outputs[i]!.bits);
      if (u || v !== want[i]) return false;
    }
  }
  return true;
}

/** Turn a blueprint into concrete parts and wires for one lane, positioned at (x, y). */
export function instantiate(bp: Blueprint, lane: number, x: number, y: number, idPrefix: string): { parts: Part[]; wires: Wire[] } {
  const id = (key: string) => `${idPrefix}${lane}_${key}`;
  const parts: Part[] = bp.parts.map((p) => ({ id: id(p.key), kind: p.kind, x: x + p.dx, y: y + p.dy, rot: 0, props: { ...(p.props ?? {}) } }));
  const end = (s: string) => {
    if (s === "CLK") return { part: CLK_ID, pin: "o" };
    if (s.startsWith("IN:")) return { part: inId(lane, s.slice(3)), pin: "o" };
    if (s.startsWith("OUT:")) return { part: outId(lane, s.slice(4)), pin: "i" };
    const [k, pin] = s.split(".");
    return { part: id(k!), pin: pin! };
  };
  const wires: Wire[] = bp.wires.map(([a, b], i) => ({ id: `${idPrefix}${lane}_w${i}`, from: end(a), to: end(b) }));
  return { parts, wires };
}

/** Cost of one lane built from this blueprint: the "par" a player can try to beat. */
export function blueprintCost(bp: Blueprint, o: Order, project: Project) {
  const st = laneProject(bp, o, project).stats();
  return { gates: st.gates, critical: st.critical };
}

/** Sanity check used by tests: a part's pin exists. */
export function hasPin(part: Part, pin: string, project: Project) {
  return partGeom(part, project).pins.some((p) => p.id === pin);
}

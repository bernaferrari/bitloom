import { processors } from "./labMarkers";
import { partGeom } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { uid } from "../state/store";
import { Words, alu, pc, regfile } from "./cpuSolutions";

export { processors } from "./labMarkers";

// Build ordinary chips. Each unit decodes just the fields it needs from
// the same instruction bus, keeping the control wires inside the unit.
export function buildUnit(
  project: Project,
  id: string,
  name: string,
  color: string,
  inputs: Record<string, number>,
  outputs: Record<string, number>,
  build: (n: Words) => Record<string, string>,
) {
  const c: Circuit = {
    id,
    name,
    color,
    glyph: ({ regs: "REG", next: "PC", mem: "RAM", exec: "ALU" } as Record<string, string>)[id],
    isChip: true,
    pinOrder: { inputs: Object.keys(inputs), outputs: Object.keys(outputs) },
    parts: [],
    wires: [],
    notes: [],
  };
  project.circuits[id] = c;
  const n = new Words();
  const result = build(n);
  for (const key of Object.keys(result)) n.wire(result[key]!, key + ".i");
  const port = (key: string, width: number, input: boolean, i: number): Part => ({
    id: key,
    kind: input ? "number" : "probe",
    props: { bits: width },
    label: key,
    x: 0,
    y: i * 7,
    rot: 0,
  });
  Object.entries(inputs).forEach(([key, w], i) => c.parts.push(port(key, w, true, i)));
  const end = (s: string) => {
    const [part, pin] = s.split(".");
    return { part: part!, pin: pin! };
  };
  c.wires = n.wires.map(([a, b], i) => ({ id: "w" + i, from: end(a), to: end(b) }));
  // Builders emit dependencies first, except for feedback to the PC.
  const col = new Map<string, number>();
  const floor = new Map<number, number>();
  let last = 0;
  for (const { kind, k, props } of n.parts) {
    const depth =
      1 +
      Math.max(
        0,
        ...c.wires
          .filter((w) => w.to.part === k && (kind !== "reg" || w.to.pin === "en"))
          .map((w) => col.get(w.from.part) ?? 0),
      );
    col.set(k, depth);
    last = Math.max(last, depth);
    const part: Part = {
      id: k,
      kind,
      x: depth * 11,
      y: floor.get(depth) ?? 0,
      rot: 0,
      props: props ?? {},
    };
    if (kind === "reg")
      part.label = id === "regs" ? "R" + c.parts.filter((p) => p.kind === "reg").length : "PC";
    c.parts.push(part);
    floor.set(depth, part.y + partGeom(part, project).h + 5);
  }
  Object.entries(outputs).forEach(([key, w], i) =>
    c.parts.push({ ...port(key, w, false, i), x: (last + 1) * 11 }),
  );
}

function unit(
  project: Project,
  id: string,
  name: string,
  color: string,
  inputs: Record<string, number>,
  outputs: Record<string, number>,
  build: (n: Words, b: string[], op: string[]) => Record<string, string>,
) {
  buildUnit(project, id, name, color, inputs, outputs, (n) => {
    const bits = n.split("IR.o", 16);
    return build(n, bits, n.decoder(n.merge(bits.slice(12)), 4));
  });
}

export function buildProcessor() {
  const c: Circuit = { id: "main", name: "Mini-Beta", parts: [], wires: [], notes: [] };
  const project: Project = {
    id: uid("p_"),
    name: "Mini-Beta · 8-bit CPU",
    main: c.id,
    circuits: { main: c },
    updatedAt: Date.now(),
  };
  unit(
    project,
    "regs",
    "Registers",
    "#4388dd",
    { IR: 16, CLK: 1, WD: 8 },
    { A: 8, B: 8 },
    (n, b, op) => {
      const rc = n.merge(b.slice(10, 12));
      const rb = n.mux([n.merge(b.slice(0, 2)), rc], op[11]!, 2);
      const rf = regfile(n, rc, n.inv(op[11]!), n.merge(b.slice(8, 10)), rb, "CLK.o");
      rf.write("WD.o");
      return { A: rf.a, B: rf.b };
    },
  );
  unit(project, "exec", "ALU", "#9773d9", { IR: 16, A: 8, B: 8 }, { Y: 8 }, (n, b, op) => {
    const fn = n.merge(
      [[1, 3, 5, 7], [2, 3, 6, 7, 9], [4, 5, 6, 7], [15]].map((indices) =>
        n.any(indices.map((i) => op[i]!)),
      ),
    );
    const rhs = n.mux(["B.o", n.merge(b.slice(0, 8))], n.any(op.slice(8, 12)), 8);
    return { Y: alu(n, "A.o", rhs, fn) };
  });
  unit(
    project,
    "next",
    "Next PC",
    "#318a92",
    { IR: 16, A: 8, CLK: 1, RST: 1 },
    { PC: 8, LINK: 8 },
    (n, b, op) => {
      const p = pc(n, "RST.o", "CLK.o");
      const z = n.cmp("A.o", n.k(0, 8)).eq;
      const take = n.any([n.gate("and", [op[12]!, z]), n.gate("and", [op[13]!, n.inv(z)])]);
      p.next(n.mux([p.plus1, n.merge(b.slice(0, 8)), "A.o", "A.o"], n.merge([take, op[14]!]), 8));
      return { PC: p.q, LINK: p.plus1 };
    },
  );
  unit(
    project,
    "mem",
    "Memory",
    "#d58d39",
    { IR: 16, Y: 8, B: 8, LINK: 8, CLK: 1, IN: 8 },
    { OUT: 8, OUTEN: 1, INRD: 1, WD: 8 },
    (n, _b, op) => {
      const out = n.cmp("Y.o", n.k(255, 8)).eq;
      const input = n.cmp("Y.o", n.k(254, 8)).eq;
      const ram = n.add("ram", { bits: 8, addr: 8 });
      n.wire("Y.o", ram + ".a");
      n.wire("B.o", ram + ".d");
      n.wire(n.gate("and", [op[11]!, n.inv(out)]), ram + ".we");
      n.wire("CLK.o", ram + ".clk");
      const data = n.mux([ram + ".q", "IN.o"], input, 8);
      const sel = n.merge([n.any(op.slice(12, 15)), op[10]!]);
      return {
        OUT: "B.o",
        OUTEN: n.gate("and", [op[11]!, out]),
        INRD: n.gate("and", [op[10]!, input]),
        WD: n.mux(["Y.o", "LINK.o", data, n.k(0, 8)], sel, 8),
      };
    },
  );
  function add(id: string, x: number, y: number, kind = "chip", bits = 8) {
    c.parts.push({
      id,
      x,
      y,
      kind,
      rot: 0,
      props: kind === "chip" ? { circuit: id } : { bits },
      label: kind === "chip" ? undefined : id,
    });
  }
  function wire(a: string, pin: string, b: string, input: string, points?: number[][]) {
    c.wires.push({
      id: "w" + c.wires.length,
      from: { part: a, pin },
      to: { part: b, pin: input },
      via: points?.map(([x, y]) => ({ x: x!, y: y! })),
    });
  }
  add("regs", 14, 7);
  add("exec", 33, 6);
  add("next", 33, 25);
  add("mem", 54, 7);
  add("INSTR", 0, 0, "number", 16);
  add("CLK", 3, 21, "switch", 1);
  add("RST", 3, 31, "switch", 1);
  add("IN", 35, 39, "number");
  add("OUT", 72, 6, "probe");
  add("OUTEN", 72, 12, "probe", 1);
  add("INRD", 72, 18, "probe", 1);
  add("PC", 72, 27, "probe");
  const bend = (x: number) => [
    [x, 0],
    [x, 1],
  ];
  wire("INSTR", "o", "regs", "IR", bend(10));
  wire("INSTR", "o", "exec", "IR", bend(30));
  wire("INSTR", "o", "next", "IR", bend(30));
  wire("INSTR", "o", "mem", "IR", bend(52));
  wire("CLK", "o", "regs", "CLK", bend(8));
  wire("CLK", "o", "next", "CLK", bend(24));
  wire("CLK", "o", "mem", "CLK", bend(50));
  wire("RST", "o", "next", "RST");
  wire("IN", "o", "mem", "IN", bend(52));
  wire("regs", "A", "exec", "A", bend(27));
  wire("regs", "B", "exec", "B", bend(24));
  wire("regs", "A", "next", "A", bend(27));
  wire("regs", "B", "mem", "B", [
    [24, 11],
    [24, 17],
    [47, 17],
    [47, 12],
  ]);
  wire("exec", "Y", "mem", "Y");
  wire("next", "LINK", "mem", "LINK", bend(48));
  wire("mem", "WD", "regs", "WD", [
    [68, 16],
    [68, 36],
    [11, 36],
    [11, 12],
  ]);
  wire("mem", "OUT", "OUT", "i", bend(69));
  wire("mem", "OUTEN", "OUTEN", "i", bend(70));
  wire("mem", "INRD", "INRD", "i", bend(70));
  wire("next", "PC", "PC", "i");
  processors.add(project);
  return project;
}

import { dataMemory } from "./rvMemory";
import { tileUnits } from "./vectorTiles";
import type { Lanes } from "../model/vectorLanes";
import { layoutComputer } from "./computerLayout";
import type { Circuit, Project } from "../model/types";
import { chipGeom } from "../model/library";
import type { Words } from "./cpuSolutions";
import { buildPipelineCpu, pipelineExamples } from "./pipelineCpu";
import { buildUnit } from "./processor";
import { assembleShader, defaultKernel, hexWords, sprite, uploadProgram } from "./pixelProgram";

export const computerExamples = new WeakSet<Project>();
export function isPixelComputer(p: Project) {
  return (
    p.main === "computer" &&
    ["main", "fabric", "gpu", "vector", "quad", "lane", "sequencer", "ifetch"].every(
      (id) => !!p.circuits[id],
    )
  );
}
function chip(n: Words, circuit: string, id: string, inputs: Record<string, string>) {
  n.add("chip", { circuit }, id);
  for (const [pin, src] of Object.entries(inputs)) n.wire(src, id + "." + pin);
}
function reg(n: Words, id: string, bits: number, d: string, clk: string, en?: string) {
  n.add("reg", { bits }, id);
  n.wire(d, id + ".d");
  n.wire(clk, id + ".clk");
  if (en) n.wire(en, id + ".en");
  return id + ".q";
}
function connect(c: Circuit, from: string, to: string) {
  const pin = (s: string) => {
    const [part, id] = s.split(".");
    return { part: part!, pin: id! };
  };
  c.wires.push({ id: "link" + c.wires.length, from: pin(from), to: pin(to) });
}
function port(
  c: Circuit,
  id: string,
  bits: number,
  input: boolean,
  src: string,
  x: number,
  y: number,
) {
  c.parts.push({ id, kind: input ? "number" : "probe", x, y, rot: 0, label: id, props: { bits } });
  if (input) connect(c, id + ".o", src);
  else connect(c, src, id + ".i");
  if (c.pinOrder) (input ? c.pinOrder.inputs : c.pinOrder.outputs).push(id);
}
function cpuInterface(p: Project) {
  // Replace the local RAM in MEM. The load bypass and write-back pipeline
  // still consume the value returned by the single physical RAM on the bus.
  const m = p.circuits.memory!;
  if (p.circuits.rvInteger) {
    dataMemory(p, true);
    const edge = Math.max(...m.parts.map((q) => q.x)) + 24;
    port(m, "RETURN", 32, true, "mem.RETURN", 0, 68);
    port(m, "WRITE", 32, false, "mem.WRITE", edge, 54);
    port(m, "READ", 1, false, "control.LOAD", edge, 65);
  } else {
    buildUnit(
      p,
      "data",
      "Load return",
      "#4865c4",
      { Y: 32, LOAD: 1, DATA: 32 },
      { WD: 32 },
      (n) => ({
        WD: n.mux(["Y.o", "DATA.o"], "LOAD.o", 32),
      }),
    );
    m.wires = m.wires.filter((w) => w.to.part !== "mem" || ["Y", "LOAD"].includes(w.to.pin));
    port(m, "RETURN", 32, true, "mem.DATA", 74, 61);
    port(m, "WRITE", 32, false, "Store.q", 112, 54);
    port(m, "READ", 1, false, "control.LOAD", 112, 65);
  }
  const core = p.circuits.main!;
  const shift = core.parts.find((q) => q.id === "memory")!.x - 99;
  core.isChip = true;
  core.name = "MIPS CPU";
  core.glyph = "CPU";
  core.color = "#365dd6";
  core.pinOrder = { inputs: [], outputs: [] };
  port(core, "RETURN", 32, true, "memory.RETURN", 82 + shift, 36);
  core.parts.push({
    id: "index",
    kind: "chip",
    props: { circuit: "wordIndex" },
    rot: 0,
    x: 132 + shift,
    y: -32,
  });
  connect(core, "memory.ADDR", "index.WORD");
  port(core, "ADDRESS", 8, false, "index.INDEX", 161 + shift, -22);
  port(core, "DATA", 32, false, "memory.WRITE", 161 + shift, 33);
  port(core, "WE", 1, false, "memory.STORE", 161 + shift, 40);
  port(core, "RE", 1, false, "memory.READ", 161 + shift, 47);
  port(core, "CLK", 1, false, "memory.TICK", 161 + shift, 54);
}

function fabric(p: Project) {
  buildUnit(
    p,
    "arbiter",
    "Bus arbiter",
    "#3267ac",
    { WE: 1, RE: 1, REQUEST: 1 },
    { CPU: 1, GRANT: 1, WAIT: 1 },
    (n) => {
      const busy = n.any(["WE.o", "RE.o"]);
      return {
        CPU: busy,
        GRANT: n.gate("and", ["REQUEST.o", n.inv(busy)]),
        WAIT: n.gate("and", ["REQUEST.o", busy]),
      };
    },
  );
  buildUnit(
    p,
    "line",
    "Row cache",
    "#3267ac",
    { ROW: 4, DATA: 32, FILL: 1, FLUSH: 1, CLK: 1 },
    { MASK: 16, HIT: 1 },
    (n) => {
      const valid = reg(n, "valid", 1, "FILL.o", "CLK.o", n.any(["FLUSH.o", "FILL.o"]));
      const tag = reg(n, "tag", 4, "ROW.o", "CLK.o", "FILL.o");
      const data = reg(
        n,
        "line",
        16,
        n.merge(n.split("DATA.o", 32).slice(0, 16)),
        "CLK.o",
        "FILL.o",
      );
      return { MASK: data, HIT: n.gate("and", [valid, n.cmp(tag, "ROW.o", 4).eq]) };
    },
  );
  buildUnit(
    p,
    "fabric",
    "Shared memory",
    "#3267ac",
    { ADDRESS: 8, DATA: 32, WE: 1, RE: 1, CLK: 1, ROW: 4 },
    { RETURN: 32, MASK: 16, READY: 1, GCLK: 1 },
    (n) => {
      const start = n.gate("and", ["WE.o", n.cmp("ADDRESS.o", n.k(16, 8)).eq]);
      const enabled = reg(n, "launch", 1, n.k(1, 1), "CLK.o", start);
      const request = n.gate("and", [enabled, n.inv("cache.HIT")]);
      chip(n, "arbiter", "arb", { WE: "WE.o", RE: "RE.o", REQUEST: request });
      const row = n.merge([...n.split("ROW.o", 4), ...Array<string>(4).fill(n.k(0, 1))]);
      n.add("ram", { bits: 32, addr: 8 }, "ram");
      n.wire(n.mux([row, "ADDRESS.o"], "arb.CPU", 8), "ram.a");
      n.wire("DATA.o", "ram.d");
      n.wire("WE.o", "ram.we");
      n.wire("CLK.o", "ram.clk");
      chip(n, "line", "cache", {
        ROW: "ROW.o",
        DATA: "ram.q",
        FILL: "arb.GRANT",
        FLUSH: "WE.o",
        CLK: "CLK.o",
      });
      // Divide by two on the falling edge, after rising-edge writes settle.
      const gpu = reg(n, "divider", 1, n.inv("divider.q"), n.inv("CLK.o"));
      return {
        RETURN: "ram.q",
        MASK: "cache.MASK",
        READY: n.gate("and", [enabled, "cache.HIT"]),
        GCLK: gpu,
      };
    },
  );
}

function shader(p: Project, program: number[], width: Lanes) {
  if (width > 16)
    buildUnit(p, "nextTile", "Tile boundary", "#8052ae", { ROW: 4 }, { NEXT: 5 }, (n) => {
      const bits = n.split("ROW.o", 4).slice(0, width === 64 ? 2 : 4);
      const last = n.gate("and", bits);
      return { NEXT: n.mux([n.k(4, 5), n.k(0, 5)], last, 5) };
    });
  buildUnit(
    p,
    "sequencer",
    "Shader control",
    "#8354b5",
    { READY: 1, CLK: 1 },
    { ROW: 4, IR: 7, X: 4, EXEC: 1, DRAW: 1 },
    (n) => {
      const last = n.cmp("phase.q", n.k(19, 5), 5).eq;
      const inc = n.adder("phase.q", n.k(1, 5), 5);
      const zero = n.k(0, 5);
      if (width > 16) chip(n, "nextTile", "boundary", { ROW: "row.q" });
      const phase = reg(
        n,
        "phase",
        5,
        n.mux([inc, width === 16 ? zero : "boundary.NEXT"], last, 5),
        "CLK.o",
        "READY.o",
      );
      const row = reg(
        n,
        "row",
        4,
        n.adder("row.q", n.k(1, 4), 4),
        "CLK.o",
        n.gate("and", [last, "READY.o"]),
      );
      const bits = n.split(phase, 5);
      const execute = n.cmp(phase, n.k(4, 5), 5).lt;
      n.add("rom", { bits: 7, addr: 2, data: hexWords(program) }, "shader");
      n.wire(n.merge(bits.slice(0, 2)), "shader.a");
      return {
        ROW: row,
        IR: "shader.q",
        X: n.adder(n.merge(bits.slice(0, 4)), n.k(12, 4), 4),
        EXEC: n.gate("and", [execute, "READY.o"]),
        DRAW: n.gate("and", [n.inv(execute), "READY.o"]),
      };
    },
  );
  buildUnit(
    p,
    "lane",
    "Shader lane",
    "#8052ae",
    { IR: 7, X: 3, Y: 3, EN: 1, CLK: 1, MASK: 1 },
    { RGB: 3 },
    (n) => {
      const bits = n.split("IR.o", 7);
      const imm = n.merge(bits.slice(0, 3));
      const b = n.mux([imm, "X.o", "Y.o", imm], n.merge(bits.slice(3, 5)), 3);
      const alu = n.mux(
        [b, n.adder("R.q", b, 3), n.gate("xor", ["R.q", b], 3), n.gate("and", ["R.q", b], 3)],
        n.merge(bits.slice(5)),
        3,
      );
      const q = reg(n, "R", 3, alu, "CLK.o", "EN.o");
      n.add("and", { inputs: 2, bits: 3 }, "ink");
      n.wire(q, "ink.i0");
      n.wire(n.merge(Array<string>(3).fill("MASK.o")), "ink.i1");
      return { RGB: "ink.o" };
    },
  );
  buildUnit(
    p,
    "quad",
    "Four lanes",
    "#8052ae",
    { IR: 7, Y: 3, EN: 1, CLK: 1, MASK: 4, HI: 1, PICK: 2 },
    { RGB: 3 },
    (n) => {
      const mask = n.split("MASK.o", 4);
      const lanes = mask.map((bit, i) => {
        const id = "lane" + i;
        chip(n, "lane", id, {
          IR: "IR.o",
          X: n.merge([n.k(i & 1, 1), n.k(i >> 1, 1), "HI.o"]),
          Y: "Y.o",
          EN: "EN.o",
          CLK: "CLK.o",
          MASK: bit,
        });
        return id + ".RGB";
      });
      return { RGB: n.mux(lanes, "PICK.o", 3) };
    },
  );
  buildUnit(
    p,
    "vector",
    "16 lanes",
    "#8052ae",
    { IR: 7, ROW: 4, EN: 1, CLK: 1, MASK: 16, X: 4 },
    { RGB: 3 },
    (n) => {
      const mask = n.split("MASK.o", 16),
        x = n.split("X.o", 4);
      const pick = n.merge(x.slice(0, 2)),
        y = n.merge(n.split("ROW.o", 4).slice(0, 3));
      const groups = Array.from({ length: 4 }, (_, i) => {
        const id = "quad" + i;
        chip(n, "quad", id, {
          IR: "IR.o",
          Y: y,
          EN: "EN.o",
          CLK: "CLK.o",
          MASK: n.merge(mask.slice(i * 4, i * 4 + 4)),
          HI: n.k(i & 1, 1),
          PICK: pick,
        });
        return id + ".RGB";
      });
      return { RGB: n.mux(groups, n.merge(x.slice(2)), 3) };
    },
  );
  if (width > 16) {
    const seq = p.circuits.sequencer!;
    seq.parts = seq.parts.filter((p) => p.id !== "k4");
  }
  tileUnits(p, width);
  buildUnit(
    p,
    "gpu",
    "Vector GPU",
    "#8052ae",
    { MASK: 16, READY: 1, CLK: 1 },
    { ROW: 4, X: 4, Y: 4, RGB: 3, WE: 1, TICK: 1 },
    (n) => {
      chip(n, "sequencer", "seq", { READY: "READY.o", CLK: "CLK.o" });
      chip(n, width === 256 ? "plane" : width === 64 ? "band" : "vector", "simd", {
        IR: "seq.IR",
        ROW: "seq.ROW",
        EN: "seq.EXEC",
        CLK: "CLK.o",
        MASK: "MASK.o",
        X: "seq.X",
      });
      return {
        ROW: "seq.ROW",
        X: "seq.X",
        Y: "seq.ROW",
        RGB: "simd.RGB",
        WE: "seq.DRAW",
        TICK: "CLK.o",
      };
    },
  );
}

export function buildPixelComputer(fault = true, kernel = defaultKernel, width: Lanes = 16) {
  const rows = sprite.slice();
  if (fault) rows[8] = rows[8]! ^ (1 << 7);
  const p = buildPipelineCpu(uploadProgram(rows));
  pipelineExamples.delete(p);
  computerExamples.add(p);
  return attachGraphics(p, kernel, width);
}

// Only call on a fresh project. The bus takes over the CPU's private memory port.
export function attachGraphics(p: Project, kernel: string, width: Lanes) {
  const names = [
    "computer",
    "gpu",
    "fabric",
    "line",
    "arbiter",
    "vector",
    "quad",
    "lane",
    "sequencer",
  ];
  if (width !== 16) names.push("nextTile", "band");
  if (width === 256) names.push("plane");
  const conflict = names.find((id) => p.circuits[id]);
  if (conflict) throw Error("A circuit already uses the GPU name " + conflict + ".");
  cpuInterface(p);
  fabric(p);
  shader(p, assembleShader(kernel), width);
  layoutComputer(p);
  // Matching port coordinates make all three buses straight, including
  // the two return paths. These are ordinary editable package designs.
  const symbol = (...rows: number[]) => rows.map((v) => v.toString(2).padStart(8, "0")).join("");
  const side = (s: "l" | "r", at: number) => ({ side: s, at });
  const cpu = { RETURN: 2, ADDRESS: 4, DATA: 7, WE: 10, RE: 12, CLK: 14 };
  const left = Object.fromEntries(Object.entries(cpu).map(([id, y]) => [id, side("l", y)]));
  p.circuits.main!.design = {
    symbol: symbol(0, 96, 48, 24, 48, 96, 15, 0),
    ports: Object.fromEntries(Object.entries(cpu).map(([id, y]) => [id, side("r", y)])),
  };
  p.circuits.fabric!.design = {
    symbol: symbol(0, 255, 189, 255, 0, 255, 189, 255),
    ports: {
      ...left,
      ROW: side("r", 2),
      MASK: side("r", 5),
      READY: side("r", 8),
      GCLK: side("r", 14),
    },
  };
  p.circuits.gpu!.design = {
    symbol: symbol(0, 36, 126, 219, 255, 90, 129, 0),
    ports: {
      ROW: side("l", 2),
      MASK: side("l", 5),
      READY: side("l", 8),
      CLK: side("l", 14),
      X: side("r", 2),
      Y: side("r", 5),
      RGB: side("r", 8),
      WE: side("r", 11),
      TICK: side("r", 14),
    },
  };
  const root: Circuit = { id: "computer", name: "Pixel computer", parts: [], wires: [], notes: [] };
  p.main = root.id;
  p.circuits[root.id] = root;
  p.name = "MIPS + vector GPU";
  for (const [i, id] of ["main", "fabric", "gpu"].entries()) {
    const g = chipGeom(p.circuits[id]!, p);
    root.parts.push({
      id,
      kind: "chip",
      props: { circuit: id },
      rot: 0,
      x: i * 32,
      y: Math.floor((16 - g.h) / 2),
    });
  }
  root.parts.push({
    id: "display",
    kind: "screen",
    props: { res: 4, color: "rgb" },
    x: 96,
    y: 0,
    rot: 0,
    label: "Display",
  });
  for (const pin of ["ADDRESS", "DATA", "WE", "RE", "CLK"])
    connect(root, "main." + pin, "fabric." + pin);
  connect(root, "fabric.RETURN", "main.RETURN");
  for (const pin of ["MASK", "READY"]) connect(root, "fabric." + pin, "gpu." + pin);
  connect(root, "fabric.GCLK", "gpu.CLK");
  connect(root, "gpu.ROW", "fabric.ROW");
  for (const [a, b] of [
    ["X", "x"],
    ["Y", "y"],
    ["RGB", "c"],
    ["WE", "we"],
    ["TICK", "clk"],
  ])
    connect(root, "gpu." + a, "display." + b);
  return p;
}

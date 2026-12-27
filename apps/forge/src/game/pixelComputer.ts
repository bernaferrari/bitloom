import { computerExamples } from "./labMarkers";
import { boardMarks } from "../render/boardPackage";
import { dataMemory } from "./rvMemory";
import { tileUnits } from "./vectorTiles";
import type { Lanes } from "../model/vectorLanes";
import { layoutComputer } from "./computerLayout";
import type { Circuit, Project } from "../model/types";
import type { Words } from "./cpuSolutions";
import { buildPipelineCpu, pipelineExamples } from "./pipelineCpu";
import { buildUnit } from "./processor";
import { assembleShader, defaultKernel, hexWords, waveform, uploadProgram } from "./pixelProgram";

export { computerExamples } from "./labMarkers";
export function isPixelComputer(p: Project) {
  return (
    p.main === "computer" &&
    ["main", "fabric", "gpu", "vector", "quad", "lane", "sequencer", "ifetch"].every(
      (id) => !!p.circuits[id],
    )
  );
}
// The interface survives disconnects, so a broken board can still be compared
// with the right reference. Saved boards with a clock inside Fetch lack SYS.
export function hasBoardDevices(p: Project) {
  return (
    !!p.circuits.main?.pinOrder?.inputs.includes("SYS") && !!p.circuits.sram && !!p.circuits.timing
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

function boardDevices(p: Project) {
  buildUnit(p, "timing", "Clock divider", "#365dd6", {}, { CPU: 1, GPU: 1 }, (n) => {
    n.add("clock", {}, "osc");
    // Change the slow clock between CPU writes, on each falling edge.
    return { CPU: "osc.o", GPU: reg(n, "divider", 1, n.inv("divider.q"), n.inv("osc.o")) };
  });
  buildUnit(p, "sram", "1 KiB RAM", "#267e86", { A: 8, D: 32, WE: 1, CLK: 1 }, { Q: 32 }, (n) => {
    n.add("ram", { bits: 32, addr: 8 }, "ram");
    for (const pin of ["A", "D", "WE", "CLK"]) n.wire(pin + ".o", "ram." + pin.toLowerCase());
    return { Q: "ram.q" };
  });
}

function fabric(p: Project, external: boolean) {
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
    external ? "Memory bus" : "Shared memory",
    "#3267ac",
    { ADDRESS: 8, DATA: 32, WE: 1, RE: 1, CLK: 1, ROW: 4, ...(external ? { READ: 32 } : {}) },
    {
      RETURN: 32,
      MASK: 16,
      READY: 1,
      ...(external ? { ADDR: 8, WRITE: 32, STORE: 1, TICK: 1 } : { GCLK: 1 }),
    },
    (n): Record<string, string> => {
      const start = n.gate("and", ["WE.o", n.cmp("ADDRESS.o", n.k(16, 8)).eq]);
      const enabled = reg(n, "launch", 1, n.k(1, 1), "CLK.o", start);
      const request = n.gate("and", [enabled, n.inv("cache.HIT")]);
      chip(n, "arbiter", "arb", { WE: "WE.o", RE: "RE.o", REQUEST: request });
      const row = n.merge([...n.split("ROW.o", 4), ...Array<string>(4).fill(n.k(0, 1))]);
      const address = n.mux([row, "ADDRESS.o"], "arb.CPU", 8);
      if (!external) {
        n.add("ram", { bits: 32, addr: 8 }, "ram");
        n.wire(address, "ram.a");
        n.wire("DATA.o", "ram.d");
        n.wire("WE.o", "ram.we");
        n.wire("CLK.o", "ram.clk");
      }
      const read = external ? "READ.o" : "ram.q";
      chip(n, "line", "cache", {
        ROW: "ROW.o",
        DATA: read,
        FILL: "arb.GRANT",
        FLUSH: "WE.o",
        CLK: "CLK.o",
      });
      if (external)
        return {
          RETURN: read,
          MASK: "cache.MASK",
          READY: n.gate("and", [enabled, "cache.HIT"]),
          ADDR: address,
          WRITE: "DATA.o",
          STORE: "WE.o",
          TICK: "CLK.o",
        };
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

export function buildPixelComputer(
  fault = true,
  kernel = defaultKernel,
  width: Lanes = 16,
  integrated = false,
) {
  const rows = waveform.slice();
  if (fault) rows[8] = rows[8]! ^ (1 << 7);
  const p = buildPipelineCpu(uploadProgram(rows));
  pipelineExamples.delete(p);
  computerExamples.add(p);
  return attachGraphics(p, kernel, width, integrated);
}

// Only call on a fresh project. The bus takes over the CPU's private memory port.
export function attachGraphics(p: Project, kernel: string, width: Lanes, integrated = false) {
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
  const fetch = p.circuits.ifetch!;
  const clock = fetch.parts.find((q) => q.id === "clock" && q.kind === "clock");
  // Preserve custom clock sources and the memory-mapped keyboard in Star Catch.
  const external =
    !!clock &&
    !integrated &&
    !p.circuits.timing &&
    !p.circuits.sram &&
    !p.circuits.main!.parts.some((q) => q.id === "SYS");
  if (external) {
    clock.kind = "switch";
    clock.label = "Clock";
    fetch.pinOrder?.inputs.push(clock.id);
    port(p.circuits.main!, "SYS", 1, true, "ifetch.clock", -16, -18);
    boardDevices(p);
  }
  fabric(p, external);
  shader(p, assembleShader(kernel), width);
  layoutComputer(p, external);

  const side = (s: "l" | "r" | "t" | "b", at: number) => ({ side: s, at });
  const cpu = { RETURN: 2, ADDRESS: 4, DATA: 7, WE: 10, RE: 12, CLK: 14 };
  const pins = (positions: Record<string, number>, edge: Parameters<typeof side>[0]) =>
    Object.fromEntries(Object.entries(positions).map(([id, at]) => [id, side(edge, at)]));
  const shared = external ? { ROW: 3, MASK: 13, READY: 8 } : { ROW: 2, MASK: 5, READY: 8 };
  const bus = { READ: 2, ADDR: 5, WRITE: 8, STORE: 11, TICK: 14 };
  const banks = boardMarks.sram;
  const footprint = external ? { minSize: 16 } : {};
  p.circuits.main!.design = {
    ...footprint,
    symbol: boardMarks.main,
    ports: { ...pins(cpu, "r"), ...(external ? { SYS: side("b", 8) } : {}) },
  };
  p.circuits.fabric!.design = {
    ...footprint,
    symbol: external ? boardMarks.fabric : banks,
    ports: {
      ...pins(cpu, "l"),
      ...pins(shared, "b"),
      ...(external ? pins(bus, "r") : { GCLK: side("b", 14) }),
    },
  };
  p.circuits.gpu!.design = {
    ...footprint,
    symbol: boardMarks.gpu,
    ports: {
      ...pins(shared, "t"),
      CLK: external ? side("l", 8) : side("t", 14),
      ...pins({ X: 2, Y: 5, RGB: 8, WE: 11, TICK: 14 }, external ? "r" : "l"),
    },
  };
  if (external) {
    p.circuits.timing!.design = {
      ...footprint,
      symbol: boardMarks.timing,
      ports: { CPU: side("t", 8), GPU: side("r", 8) },
    };
    p.circuits.sram!.design = {
      ...footprint,
      symbol: banks,
      ports: pins({ Q: bus.READ, A: bus.ADDR, D: bus.WRITE, WE: bus.STORE, CLK: bus.TICK }, "l"),
    };
  }
  const root: Circuit = { id: "computer", name: "Pixel computer", parts: [], wires: [], notes: [] };
  p.main = root.id;
  p.circuits[root.id] = root;
  p.name = "MIPS + vector GPU";
  const right = external ? 36 : 50,
    bottom = 30;
  const chips: [string, number, number][] = [
    ["main", 0, 0],
    ["fabric", right, 0],
    ["gpu", right, bottom],
  ];
  if (external) chips.push(["sram", 72, 0], ["timing", 0, bottom]);
  for (const [id, x, y] of chips) {
    root.parts.push({
      id,
      kind: "chip",
      props: { circuit: id },
      rot: 0,
      x,
      y,
    });
  }
  root.parts.push({
    id: "display",
    kind: "screen",
    props: {
      res: 4,
      color: "rgb",
      pattern: "wave-centred",
      ...(external ? {} : { connector: "right" }),
    },
    x: external ? 72 : 0,
    y: bottom,
    rot: 0,
    label: "Display",
  });
  for (const pin of ["ADDRESS", "DATA", "WE", "RE", "CLK"])
    connect(root, "main." + pin, "fabric." + pin);
  connect(root, "fabric.RETURN", "main.RETURN");
  for (const pin of ["MASK", "READY"]) connect(root, "fabric." + pin, "gpu." + pin);
  if (external) {
    connect(root, "timing.CPU", "main.SYS");
    connect(root, "timing.GPU", "gpu.CLK");
    connect(root, "sram.Q", "fabric.READ");
    connect(root, "fabric.ADDR", "sram.A");
    connect(root, "fabric.WRITE", "sram.D");
    connect(root, "fabric.STORE", "sram.WE");
    connect(root, "fabric.TICK", "sram.CLK");
  } else connect(root, "fabric.GCLK", "gpu.CLK");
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

import type { Project } from "../model/types";
import type { BlueprintBundle } from "../net/blueprint";
import type { Words } from "./cpuSolutions";
import { buildUnit } from "./processor";
import { buildPipelineCpu, pipelineExamples } from "./pipelineCpu";
import { assembleRV, rvLessons } from "./rvProgram";
import { unit, chip, executionUnits, eq } from "./rvUnits";
import { memoryUnits, timings, type Timing } from "./rvMemory";
import { hexWords } from "./pixelProgram";

export const sizes = [4, 16, 64] as const;
export type Lines = (typeof sizes)[number];
const blue = "#365dd6";
function position(p: Project, id: string, coords: Record<string, [number, number]>) {
  for (const q of p.circuits[id]!.parts) {
    const at = coords[q.id];
    if (at) [q.x, q.y] = at;
  }
}
function caches(p: Project, lines: Lines) {
  // Two placements share the definition but have independent data and tags.
  // Full word addresses simplify inspecting conflicts. Valid is stored separately.
  buildUnit(
    p,
    "rvCache",
    "Word cache",
    blue,
    { INDEX: 8, DATA: 32, READ: 1, STORE: 1, CLK: 1, READY: 1 },
    { Q: 32, HIT: 1, MISS: 1, LINE: 6 },
    (n) => {
      n.add("const", { bits: 6, value: lines - 1 }, "mask");
      const line = n.gate("and", [n.merge(n.split("INDEX.o", 8).slice(0, 6)), "mask.o"], 6);
      const hit = n.gate("and", ["valid.q", n.cmp("tag.q", "INDEX.o", 8).eq]);
      const miss = n.gate("and", ["READ.o", n.inv(hit)]);
      const fill = n.gate("and", [n.any([miss, "STORE.o"]), "READY.o"]);
      for (const [id, bits, src] of [
        ["valid", 1, n.k(1, 1)],
        ["tag", 8, "INDEX.o"],
        ["data", 32, "DATA.o"],
      ] as const) {
        n.add("ram", { bits, addr: 6 }, id);
        for (const [pin, net] of Object.entries({ a: line, d: src, we: fill, clk: "CLK.o" }))
          n.wire(net, id + "." + pin);
      }
      return { Q: n.mux(["DATA.o", "data.q"], hit, 32), HIT: hit, MISS: miss, LINE: line };
    },
  );
  const cache = p.circuits.rvCache!;
  for (const q of cache.parts)
    if (["mask", "valid", "data", "tag"].includes(q.id))
      q.label = q.id === "mask" ? "Index mask" : q.id[0]!.toUpperCase() + q.id.slice(1);
  position(p, "rvCache", {
    INDEX: [0, 4],
    DATA: [0, 22],
    READ: [0, 37],
    STORE: [0, 46],
    CLK: [0, 56],
    READY: [0, 66],
    mask: [22, 12],
    k0: [12, 1],
    k1: [21, 1],
    k2: [34, 3],
    valid: [58, 0],
    tag: [58, 15],
    data: [58, 29],
    k3: [76, 12],
    k4: [88, 4],
    k5: [100, 14],
    k6: [108, 35],
    k7: [24, 43],
    k8: [40, 45],
    k9: [41, 10],
    k10: [105, 23],
    Q: [126, 25],
    HIT: [126, 5],
    MISS: [126, 36],
    LINE: [126, -6],
  });
}

function latch(n: Words, id: string, bits: number, src: string, enable: string, clear?: string) {
  n.add("reg", { bits }, id);
  n.wire(clear ? n.mux([src, n.k(0, bits)], clear, bits) : src, id + ".d");
  n.wire(enable, id + ".en");
  n.wire("CLK.o", id + ".clk");
  return id + ".q";
}
function stages(p: Project, source: string) {
  // Carry the ROM limit as a fault token. An older branch may still
  // flush this speculative fetch before it reaches Execute.
  unit(
    p,
    "rvBoundary",
    "ROM boundary",
    { PC: 8, INST: 32, ADVANCE: 1, TAKE: 1, CLK: 1 },
    { IR: 32 },
    (n) => {
      const wrapped = latch(n, "PastEnd", 1, eq(n, "PC.o", 255, 8), "ADVANCE.o", "TAKE.o");
      return { IR: n.mux(["INST.o", n.k(0xfffffffe, 32)], wrapped, 32) };
    },
  );
  unit(
    p,
    "ifetch",
    "Fetch",
    { TAKE: 1, TARGET: 8, STALL: 1, STOP: 1 },
    { PC: 8, IR: 32, TICK: 1 },
    (n) => {
      n.add("clock", {}, "clock");
      n.add("reg", { bits: 8 }, "PCreg");
      n.add(
        "rom",
        { bits: 32, addr: 8, data: hexWords(assembleRV(source)), assembly: source },
        "program",
      );
      n.wire("PCreg.q", "program.a");
      chip(n, "timing", "rvTiming", {});
      chip(n, "timer", "rvDelay", { REQUEST: "cache.MISS", DELAY: "timing.FETCH", CLK: "clock.o" });
      chip(n, "cache", "rvCache", {
        INDEX: "PCreg.q",
        DATA: "program.q",
        READ: n.gate("nor", ["TAKE.o", "STOP.o"]),
        STORE: n.k(0, 1),
        CLK: "clock.o",
        READY: "timer.READY",
      });
      chip(n, "rv", "rvDecode", { WORD: "cache.Q" });
      n.wire(n.mux([n.adder("PCreg.q", n.k(1, 8)), "TARGET.o"], "TAKE.o", 8), "PCreg.d");
      n.wire("clock.o", "PCreg.clk");
      const advance = n.inv(n.any(["STALL.o", "cache.MISS", "STOP.o"]));
      n.wire(advance, "PCreg.en");
      chip(n, "bounds", "rvBoundary", {
        PC: "PCreg.q",
        INST: "rv.OUT",
        ADVANCE: advance,
        TAKE: "TAKE.o",
        CLK: "clock.o",
      });
      return {
        PC: "PCreg.q",
        IR: n.mux(["bounds.IR", n.k(0, 32)], n.any(["cache.MISS", "STOP.o"]), 32),
        TICK: "clock.o",
      };
    },
  );
  unit(
    p,
    "decode",
    "Decode",
    { CLEAR: 1, LD: 5, PC: 8, INST: 32, CLK: 1, WD: 5, WV: 32, RUN: 1 },
    { A: 32, B: 32, PCout: 8, IR: 32, TICK: 1, STALL: 1 },
    (n) => {
      const en = n.gate("and", ["RUN.o", n.inv("lock.HOLD")]);
      const word = latch(n, "IFID", 32, "INST.o", en, "CLEAR.o");
      const pc = latch(n, "Address", 8, "PC.o", en, "CLEAR.o");
      chip(n, "src", "dependencies", { IR: word });
      chip(n, "lock", "interlock", { RS: "src.RS", RT: "src.RT", LD: "LD.o" });
      chip(n, "command", "bankCmd", {
        RS: "src.RS",
        RT: "src.RT",
        WD: n.mux([n.k(0, 5), "WD.o"], "RUN.o", 5),
      });
      chip(n, "regs", "bank", { IR: "command.CMD", WD: "WV.o", TICK: "CLK.o" });
      const read = (lane: string, pin: string) => {
        chip(n, "write" + lane, "match", { SRC: pin, DST: "WD.o" });
        return n.mux(["regs." + lane, "WV.o"], "write" + lane + ".HIT", 32);
      };
      return {
        A: read("A", "src.RS"),
        B: read("B", "src.RT"),
        PCout: pc,
        IR: word,
        TICK: "CLK.o",
        STALL: n.inv(en),
      };
    },
  );
  unit(
    p,
    "alu",
    "Execute",
    { MD: 5, MV: 32, A: 32, B: 32, PC: 8, INST: 32, CLK: 1, HOLD: 1, WD: 5, WV: 32, RUN: 1 },
    { TAKE: 1, Y: 32, DATA: 32, IR: 32, TICK: 1, TARGET: 8, LD: 5, STOP: 1 },
    (n) => {
      // A trap drains older instructions and inhibits all younger ones
      // even if the user keeps the clock running past the trace.
      const stopped = latch(n, "Stopped", 1, n.k(1, 1), n.gate("and", ["RUN.o", "core.TRAP"]));
      const word = latch(n, "IDEX", 32, "INST.o", "RUN.o", n.any(["HOLD.o", "core.TAKE", stopped]));
      const pc = latch(n, "Address", 8, "PC.o", "RUN.o");
      chip(n, "src", "dependencies", { IR: word });
      const forward = (lane: string, pin: string) => {
        const raw = latch(n, "Read" + lane, 32, lane + ".o", "RUN.o");
        chip(n, "forward" + lane, "bypass", {
          SRC: pin,
          RAW: raw,
          MD: "MD.o",
          MV: "MV.o",
          WD: "WD.o",
          WV: "WV.o",
        });
        return "forward" + lane + ".VALUE";
      };
      chip(n, "core", "execute", {
        A: forward("A", "src.RS"),
        B: forward("B", "src.RT"),
        WORD: word,
        PC: pc,
      });
      return {
        TAKE: n.gate("and", ["RUN.o", "core.TAKE"]),
        STOP: stopped,
        TARGET: "core.TARGET",
        LD: n.mux([n.k(0, 5), "src.DST"], "src.LOAD", 5),
        Y: "core.Y",
        IR: n.mux([word, n.k(0, 32)], "core.TRAP", 32),
        TICK: "CLK.o",
        DATA: "core.DATA",
      };
    },
  );
  unit(
    p,
    "memory",
    "Memory",
    { Y: 32, DATA: 32, INST: 32, CLK: 1 },
    { ADDR: 32, VALUE: 32, DST: 5, IR: 32, TICK: 1, STORE: 1, RUN: 1 },
    (n) => {
      const word = latch(n, "EXMEM", 32, "INST.o", "mem.READY");
      const y = latch(n, "Result", 32, "Y.o", "mem.READY");
      const data = latch(n, "Store", 32, "DATA.o", "mem.READY");
      chip(n, "dest", "dependencies", { IR: word });
      chip(n, "control", "rvControl", { WORD: word });
      chip(n, "mem", "data", {
        Y: y,
        DATA: data,
        LOAD: "control.LOAD",
        STORE: "control.STORE",
        TICK: "CLK.o",
        FN: n.merge(n.split(word, 32).slice(12, 15)),
      });
      return {
        ADDR: y,
        VALUE: "mem.WD",
        DST: "dest.DST",
        IR: word,
        TICK: "CLK.o",
        STORE: n.gate("and", ["control.STORE", "mem.READY"]),
        RUN: "mem.READY",
      };
    },
  );
  unit(
    p,
    "commit",
    "Write back",
    { VALUE: 32, DST: 5, INST: 32, CLK: 1, RUN: 1 },
    { WD: 5, IR: 32, WV: 32 },
    (n) => ({
      WD: latch(n, "Reg", 5, "DST.o", "RUN.o"),
      IR: latch(n, "MEMWB", 32, "INST.o", "RUN.o"),
      WV: latch(n, "Value", 32, "VALUE.o", "RUN.o"),
    }),
  );
  p.circuits.main!.wires.push({
    id: "stopFetch",
    from: { part: "alu", pin: "STOP" },
    to: { part: "ifetch", pin: "STOP" },
  });
  for (const id of ["decode", "alu", "commit"])
    p.circuits.main!.wires.push({
      id: "advance" + id,
      from: { part: "memory", pin: "RUN" },
      to: { part: id, pin: "RUN" },
    });
}

export function buildRV(
  source = rvLessons[0]!.source,
  lines: Lines = 16,
  timing: Timing = timings[1]!,
  integerAdder?: BlueprintBundle,
) {
  const p = buildPipelineCpu();
  pipelineExamples.delete(p);
  p.name = "RV32I · Cache lab";
  p.circuits.main!.name = "RV32I pipeline";
  caches(p, lines);
  if (integerAdder) Object.assign(p.circuits, integerAdder.circuits);
  executionUnits(p, integerAdder?.root);
  memoryUnits(p, timing);
  stages(p, source);
  position(p, "rvInteger", {
    WORD: [0, -13],
    REG: [0, -4],
    A: [0, 9],
    B: [0, 17],
    function: [17, -16],
    k0: [47, -4],
    k1: [23, 22],
    k2: [37, 15],
    k3: [59, 9],
    shift: [43, 30],
    compare: [34, 48],
    k4: [51, 43],
    k5: [51, 52],
    k6: [68, 42],
    k7: [68, 53],
    k8: [68, 67],
    k9: [68, 76],
    k10: [68, 85],
    k11: [92, 41],
    Y: [111, 48],
  });
  position(p, "rvCompare", {
    A: [0, 0],
    B: [0, 12],
    k0: [26, 0],
    k1: [14, 30],
    k2: [30, 22],
    k3: [30, 33],
    k4: [48, 26],
    EQ: [68, 2],
    LTU: [68, 10],
    LT: [68, 27],
  });
  position(p, "rvDelay", {
    REQUEST: [0, 2],
    DELAY: [0, 13],
    CLK: [0, 36],
    Elapsed: [23, 20],
    k0: [43, 12],
    k1: [57, 2],
    k6: [71, 3],
    READY: [87, 3],
    k2: [66, 20],
    k3: [42, 32],
    k4: [56, 25],
    k5: [78, 20],
  });
  position(p, "rvImmediate", {
    WORD: [0, 23],
    op: [22, -20],
    I: [30, 7],
    S: [30, 18],
    B: [30, 29],
    U: [30, 40],
    J: [30, 51],
    k0: [44, -17],
    k1: [61, -15],
    k2: [45, -2],
    k3: [45, -9],
    k4: [66, -4],
    k5: [75, 21],
    k6: [91, 27],
    VALUE: [109, 30],
  });
  position(p, "ifetch", {
    TAKE: [0, 5],
    TARGET: [0, 12],
    STALL: [0, 24],
    clock: [0, 50],
    PCreg: [42, 8],
    program: [62, 10],
    cache: [90, 9],
    rv: [112, 12],
    timing: [46, 48],
    timer: [74, 47],
    k0: [29, 24],
    k1: [76, 28],
    k2: [2, -8],
    k3: [14, -5],
    k4: [30, 6],
    k5: [12, 35],
    k6: [28, 37],
    bounds: [134, 12],
    k7: [141, 34],
    k8: [146, 44],
    k9: [156, 15],
    STOP: [0, 40],
    PC: [174, -3],
    IR: [174, 16],
    TICK: [157, 62],
  });
  for (const id of ["alu", "decode", "memory"]) {
    for (const q of p.circuits[id]!.parts)
      if (["forwardA", "forwardB", "writeA", "writeB"].includes(q.id))
        q.label = (q.id.startsWith("forward") ? "Forward " : "Bypass ") + q.id.slice(-1);
  }

  // Keep every referenced chip, including the bank's private controls.
  const used = new Set<string>();
  function visit(id: string) {
    if (used.has(id)) return;
    used.add(id);
    for (const part of p.circuits[id]!.parts)
      if (part.kind === "chip") visit(String(part.props.circuit));
  }
  visit(p.main);
  for (const id of Object.keys(p.circuits)) if (!used.has(id)) delete p.circuits[id];

  const bypass = p.circuits.bypass!;
  const select = bypass.wires.find((w) => w.from.part === "recent" && w.to.pin === "s")!;
  select.from = { part: "forward", pin: "o" };
  bypass.parts.push(
    {
      id: "enable",
      kind: "const",
      x: 30,
      y: 31,
      rot: 0,
      label: "Forward",
      props: { bits: 1, value: 1 },
    },
    { id: "forward", kind: "and", x: 46, y: 21, rot: 0, props: { bits: 1, inputs: 2 } },
  );
  bypass.wires.push(
    { id: "matchRecent", from: { part: "recent", pin: "HIT" }, to: { part: "forward", pin: "i0" } },
    { id: "allow", from: { part: "enable", pin: "o" }, to: { part: "forward", pin: "i1" } },
  );
  return p;
}

export function settings(p: Project) {
  const value = (id: string, key: string) =>
    Number(p.circuits[id]?.parts.find((q) => q.id === key)?.props.value);
  return {
    timing: p.circuits.rvTiming
      ? {
          fetch: value("rvTiming", "fetch") + 1,
          load: value("rvTiming", "load"),
          store: value("rvTiming", "store"),
        }
      : undefined,
    lines: (value("rvCache", "mask") + 1) as Lines,
    forward: value("bypass", "enable") === 1,
  };
}
export function configureRV(
  p: Project,
  option: { lines: Lines } | { forward: boolean } | { timing: Timing },
) {
  if ("timing" in option) {
    const c = p.circuits.rvTiming;
    if (!c) throw Error("This board has no memory timer.");
    const parts = c.parts.map((q) => {
      if (q.kind !== "const" || !(q.id === "fetch" || q.id === "load" || q.id === "store"))
        return q;
      return {
        ...q,
        props: { ...q.props, value: option.timing[q.id] - (q.id === "fetch" ? 1 : 0) },
      };
    });
    return { ...p, circuits: { ...p.circuits, rvTiming: { ...c, parts } } };
  }
  const [id, key, value] =
    "lines" in option
      ? (["rvCache", "mask", option.lines - 1] as const)
      : (["bypass", "enable", Number(option.forward)] as const);
  const c = p.circuits[id]!;
  if (!c?.parts.some((q) => q.kind === "const" && q.id === key))
    throw Error("Restore the " + key + " constant first.");
  const parts = c.parts.map((q) => (q.id === key ? { ...q, props: { ...q.props, value } } : q));
  return { ...p, circuits: { ...p.circuits, [id]: { ...c, parts } } };
}

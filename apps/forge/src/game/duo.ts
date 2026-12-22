import type { Circuit, Project } from "../model/types";
import type { Words } from "./cpuSolutions";
import { buildRV } from "./rvHardware";
import { unit, chip, eq } from "./rvUnits";
import { duoLessons, duoProgram, sides, type Side } from "./duoPrograms";

// Bits 0..9 hold the byte address, 10..12 carry funct3 and the top
// two bits are read and write requests. Data travels on a separate bus.
function splitRequest(n: Words, s: string) {
  const bits = n.split(s, 15);
  return { bits, index: n.merge(bits.slice(2, 10)), load: bits[13]!, store: bits[14]! };
}
function reg(n: Words, id: string, bits: number, d: string, en?: string, clk = "CLK.o") {
  n.add("reg", { bits }, id);
  n.wire(d, id + ".d");
  n.wire(clk, id + ".clk");
  if (en) n.wire(en, id + ".en");
  return id + ".q";
}
function local(p: Project) {
  // A snoop checks the stored tag independently of the CPU's read address.
  // The single bus never fills a line and invalidates it on the same edge.
  unit(
    p,
    "duoLine",
    "Cache line",
    { INDEX: 8, VALUE: 32, FILL: 1, SNOOP: 8, DROP: 1, CLK: 1 },
    { HIT: 1, Q: 32, EVICT: 1 },
    (n) => {
      const tag = reg(n, "Tag", 8, "INDEX.o", "FILL.o");
      const data = reg(n, "Word", 32, "VALUE.o", "FILL.o");
      const invalidate = n.gate("and", ["DROP.o", n.cmp(tag, "SNOOP.o", 8).eq]);
      const valid = reg(n, "Valid", 1, "FILL.o", n.any([invalidate, "FILL.o"]));
      return {
        HIT: n.gate("and", [valid, n.cmp(tag, "INDEX.o", 8).eq]),
        Q: data,
        EVICT: n.gate("and", [valid, invalidate]),
      };
    },
  );
  unit(
    p,
    "localCache",
    "Private L1",
    { CMD: 15, DATA: 32, WORD: 32, ACK: 1, SNOOP: 9, CLK: 1 },
    { REQ: 15, SEND: 32, Q: 32, READY: 1, TICK: 1 },
    (n) => {
      const { bits, index, load, store } = splitRequest(n, "CMD.o");
      const snoop = n.split("SNOOP.o", 9);
      const tag = n.merge(snoop.slice(0, 8));
      const line = n.merge(bits.slice(2, 4));
      const hit = [],
        words = [];
      for (let i = 0; i < 4; i++) {
        const id = "line" + i;
        chip(n, id, "duoLine", {
          INDEX: index,
          VALUE: "WORD.o",
          FILL: n.gate("and", ["ACK.o", eq(n, line, i, 2)]),
          SNOOP: tag,
          DROP: snoop[8]!,
          CLK: "CLK.o",
        });
        hit.push(id + ".HIT");
        words.push(id + ".Q");
      }
      const match = n.mux(hit, line, 1);
      const miss = n.gate("and", [load, n.inv(match)]);
      const waiting = n.gate("and", [n.any([miss, store]), n.inv("ACK.o")]);
      return {
        REQ: n.merge([...bits.slice(0, 13), miss, store]),
        SEND: "DATA.o",
        Q: n.mux(["WORD.o", n.mux(words, line, 32)], match, 32),
        READY: n.inv(waiting),
        TICK: "CLK.o",
      };
    },
  );
}

// Match the visible data path across the three sheets. The owner's
// feedback lane runs above the request logic, clear of the clock.
function layoutControl(p: Project) {
  const place = (id: string, positions: Record<string, [number, number]>) => {
    for (const part of p.circuits[id]!.parts) {
      const at = positions[part.id];
      if (at) [part.x, part.y] = at;
    }
  };
  place("busGrant", {
    A: [0, 3],
    B: [0, 8],
    first: [20, 12],
    READY: [0, 26],
    CLK: [0, 33],
    choose: [31, 3],
    hold: [55, 8],
    k0: [17, 19],
    k1: [36, 24],
    OWNER: [73, 11],
    BUSY: [73, 20],
    DONE: [73, 25],
  });
  p.circuits.busPick!.glyph = "PICK";
  const grant = p.circuits.busGrant!;
  grant.wires.find((w) => w.to.part === "choose" && w.to.pin === "OWNER")!.via = [
    { x: 68, y: 12 },
    { x: 68, y: -2 },
    { x: 27, y: -2 },
    { x: 27, y: 10 },
  ];
  place("busPick", {
    B: [0, 2],
    A: [0, 9],
    FIRST: [0, 17],
    OWNER: [0, 25],
    DONE: [0, 30],
    CLK: [0, 35],
    k1: [16, 9],
    k0: [41, 14],
    k2: [53, 8],
    k3: [65, 2],
    PICK: [78, 3],
    k4: [12, 25],
    k5: [21, 25],
    Next: [32, 26],
  });
  place("busHold", {
    PICK: [0, 3],
    BUSY: [0, 23],
    READY: [0, 29],
    CLK: [0, 35],
    k0: [48, 2],
    Selected: [31, 13],
    k1: [14, 29],
    k2: [21, 23],
    Locked: [31, 24],
    OWNER: [61, 4],
  });
  p.circuits.busHold!.wires.find((w) => w.to.part === "Selected" && w.to.pin === "d")!.via = [
    { x: 56, y: 5 },
    { x: 56, y: -2 },
    { x: 26, y: -2 },
    { x: 26, y: 14 },
  ];
  place("duoLine", {
    INDEX: [0, 3],
    VALUE: [0, 35],
    FILL: [0, 26],
    SNOOP: [0, 16],
    DROP: [0, 21],
    CLK: [0, 42],
    Tag: [21, 3],
    Word: [21, 35],
    Valid: [59, 26],
    k0: [33, 15],
    k1: [43, 17],
    k2: [51, 21],
    k3: [34, 3],
    k4: [72, 4],
    k5: [72, 16],
    HIT: [86, 5],
    Q: [86, 35],
    EVICT: [86, 17],
  });
}

function bus(p: Project) {
  // Separate the next request from the in-flight transfer. Each sheet
  // exposes the pins needed to explain one decision while stepping.
  unit(
    p,
    "busPick",
    "Choose core",
    { A: 1, B: 1, FIRST: 1, OWNER: 1, DONE: 1, CLK: 1 },
    { PICK: 1 },
    (n) => {
      const preferB = n.gate("xor", ["Next.q", "FIRST.o"]);
      const pick = n.gate("and", ["B.o", n.any([preferB, n.inv("A.o")])]);
      reg(n, "Next", 1, n.gate("xor", [n.inv("OWNER.o"), "FIRST.o"]), "DONE.o");
      return { PICK: pick };
    },
  );
  unit(p, "busHold", "Hold grant", { PICK: 1, BUSY: 1, READY: 1, CLK: 1 }, { OWNER: 1 }, (n) => {
    const owner = n.mux(["PICK.o", "Selected.q"], "Locked.q", 1);
    reg(n, "Selected", 1, owner);
    reg(n, "Locked", 1, n.gate("and", ["BUSY.o", n.inv("READY.o")]));
    return { OWNER: owner };
  });
  unit(
    p,
    "busGrant",
    "Round-robin arbiter",
    { A: 1, B: 1, READY: 1, CLK: 1 },
    { OWNER: 1, BUSY: 1, DONE: 1 },
    (n) => {
      n.add("const", { bits: 1, value: 0 }, "first");
      const request = n.any(["A.o", "B.o"]);
      const done = n.gate("and", [request, "READY.o"]);
      chip(n, "choose", "busPick", {
        A: "A.o",
        B: "B.o",
        FIRST: "first.o",
        OWNER: "hold.OWNER",
        DONE: done,
        CLK: "CLK.o",
      });
      chip(n, "hold", "busHold", {
        PICK: "choose.PICK",
        BUSY: request,
        READY: "READY.o",
        CLK: "CLK.o",
      });
      return { OWNER: "hold.OWNER", BUSY: request, DONE: done };
    },
  );
  unit(
    p,
    "busAccess",
    "Word transaction",
    { CMD: 15, DATA: 32, OLD: 32 },
    { ADDR: 8, WRITE: 1, VALUE: 32 },
    (n) => {
      const { bits, index, store } = splitRequest(n, "CMD.o");
      const y = n.merge([...bits.slice(0, 10), ...Array<string>(22).fill(n.k(0, 1))]);
      chip(n, "merge", "rvWrite", {
        Y: y,
        WORD: "OLD.o",
        DATA: "DATA.o",
        FN: n.merge(bits.slice(10, 13)),
      });
      return { ADDR: index, WRITE: store, VALUE: n.mux(["OLD.o", "merge.VALUE"], store, 32) };
    },
  );
  unit(
    p,
    "sharedBus",
    "Shared RAM",
    { REQA: 15, DATAA: 32, REQB: 15, DATAB: 32 },
    { QA: 32, ACKA: 1, SNOOPA: 9, CLKA: 1, QB: 32, ACKB: 1, SNOOPB: 9, CLKB: 1 },
    (n) => {
      n.add("clock", {}, "clock");
      n.add("const", { bits: 1, value: 1 }, "coherent");
      const request = (side: Side) => n.any(n.split("REQ" + side + ".o", 15).slice(13));
      chip(n, "arb", "busGrant", {
        A: request("A"),
        B: request("B"),
        READY: "timer.READY",
        CLK: "clock.o",
      });
      chip(n, "access", "busAccess", {
        CMD: n.mux(["REQA.o", "REQB.o"], "arb.OWNER", 15),
        DATA: n.mux(["DATAA.o", "DATAB.o"], "arb.OWNER", 32),
        OLD: "ram.q",
      });
      chip(n, "latency", "rvTiming", {});
      chip(n, "timer", "rvDelay", {
        REQUEST: "arb.BUSY",
        DELAY: n.mux(["latency.LOAD", "latency.STORE"], "access.WRITE", 5),
        CLK: "clock.o",
      });
      const commit = n.gate("and", ["access.WRITE", "arb.DONE"]);
      n.add("ram", { bits: 32, addr: 8 }, "ram");
      n.wire("access.ADDR", "ram.a");
      n.wire("access.VALUE", "ram.d");
      n.wire(commit, "ram.we");
      n.wire("clock.o", "ram.clk");
      const ackA = n.gate("and", ["arb.DONE", n.inv("arb.OWNER")]);
      const ackB = n.gate("and", ["arb.DONE", "arb.OWNER"]);
      const addr = n.split("access.ADDR", 8);
      const notify = (ack: string) =>
        n.merge([...addr, n.gate("and", [ack, "access.WRITE", "coherent.o"])]);
      return {
        QA: "access.VALUE",
        QB: "access.VALUE",
        ACKA: ackA,
        ACKB: ackB,
        SNOOPA: notify(ackB),
        SNOOPB: notify(ackA),
        CLKA: "clock.o",
        CLKB: "clock.o",
      };
    },
  );
  p.circuits.sharedBus!.parts.find((q) => q.id === "coherent")!.label = "Invalidate";
  p.circuits.busGrant!.parts.find((q) => q.id === "first")!.label = "B first";
}

function connect(c: Circuit, src: string, dst: string) {
  const end = (s: string) => {
    const [part, pin] = s.split(".");
    return { part: part!, pin: pin! };
  };
  c.wires.push({ id: "duo" + c.wires.length, from: end(src), to: end(dst) });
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
  c.parts.push({ id, kind: input ? "number" : "probe", rot: 0, label: id, x, y, props: { bits } });
  c.pinOrder![input ? "inputs" : "outputs"].push(id);
  connect(c, input ? id + ".o" : src, input ? src : id + ".i");
}
function processors(p: Project) {
  // Both placements share the datapath and control chips. Only Fetch
  // has separate definitions so the ROMs are independently editable.
  unit(
    p,
    "data",
    "L1 interface",
    { Y: 32, DATA: 32, FN: 3, LOAD: 1, STORE: 1, TICK: 1, Q: 32, ACK: 1 },
    { WD: 32, READY: 1, CMD: 15, WRITE: 32 },
    (n) => {
      const addr = n.split("Y.o", 32).slice(0, 10);
      chip(n, "read", "rvRead", { WORD: "Q.o", Y: "Y.o", FN: "FN.o" });
      return {
        WD: n.mux(["Y.o", n.mux([n.k(0, 32), "read.VALUE"], "ACK.o", 32)], "LOAD.o", 32),
        READY: "ACK.o",
        CMD: n.merge([...addr, ...n.split("FN.o", 3), "LOAD.o", "STORE.o"]),
        WRITE: "DATA.o",
      };
    },
  );
  const m = p.circuits.memory!;
  const edge = Math.max(...m.parts.map((q) => q.x)) + 22;
  port(m, "Q", 32, true, "mem.Q", 0, 66);
  port(m, "ACK", 1, true, "mem.ACK", 0, 74);
  port(m, "CMD", 15, false, "mem.CMD", edge, 62);
  port(m, "WRITE", 32, false, "mem.WRITE", edge, 70);
  const fetch = p.circuits.ifetch!;
  const clock = fetch.parts.find((q) => q.id === "clock")!;
  clock.kind = "number";
  clock.props = { bits: 1 };
  clock.label = "CLK";
  fetch.pinOrder!.inputs.push("clock");
  const core = p.circuits.main!;
  core.isChip = true;
  core.pinOrder = { inputs: [], outputs: [] };
  core.name = "Core A";
  core.glyph = "A";
  port(core, "CLK", 1, true, "ifetch.clock", -18, 42);
  port(core, "Q", 32, true, "memory.Q", 78, 42);
  port(core, "READY", 1, true, "memory.ACK", 78, 50);
  port(core, "CMD", 15, false, "memory.CMD", 156, 38);
  port(core, "DATA", 32, false, "memory.WRITE", 156, 46);
  p.circuits.fetchB = { ...structuredClone(fetch), id: "fetchB", name: "Fetch B" };
  const b = structuredClone(core);
  b.id = "coreB";
  b.name = "Core B";
  b.glyph = "B";
  b.parts.find((q) => q.id === "ifetch")!.props.circuit = "fetchB";
  p.circuits.coreB = b;
}

export function buildDuo() {
  const p = buildRV(duoLessons[0]!.A);
  processors(p);
  local(p);
  bus(p);
  layoutControl(p);
  const root: Circuit = { id: "duo", name: "Shared memory", parts: [], wires: [], notes: [] };
  const left = { CMD: 3, DATA: 6, Q: 10, READY: 13, CLK: 17 };
  const right = { REQ: 3, SEND: 6, WORD: 9, ACK: 12, SNOOP: 15, CLK: 18 };
  const pins = (ports: Record<string, number>, side: "l" | "r") =>
    Object.fromEntries(Object.entries(ports).map(([id, at]) => [id, { side, at }]));
  const ports: Record<string, number> = {};
  p.circuits.localCache!.design = {
    symbol: "",
    ports: { ...pins(left, "l"), ...pins(right, "r"), TICK: { side: "l", at: 17 } },
  };
  for (const [i, s] of sides.entries()) {
    const id = i ? "coreB" : "main",
      y = i * 26;
    const core = p.circuits[id]!;
    core.design = { symbol: "", ports: pins(left, "r") };
    for (const [key, x, circuit] of [
      [s, 0, id],
      ["L1" + s, 32, "localCache"],
    ] as const)
      root.parts.push({ id: key, kind: "chip", rot: 0, x, y, props: { circuit } });
    const cache = "L1" + s;
    for (const pin of ["CMD", "DATA"]) connect(root, s + "." + pin, cache + "." + pin);
    for (const pin of ["Q", "READY"]) connect(root, cache + "." + pin, s + "." + pin);
    connect(root, cache + ".TICK", s + ".CLK");
    for (const [from, to] of [
      ["REQ", "REQ"],
      ["SEND", "DATA"],
      ["WORD", "Q"],
      ["ACK", "ACK"],
      ["SNOOP", "SNOOP"],
      ["CLK", "CLK"],
    ] as const) {
      const wire = "ram." + to + s,
        link = cache + "." + from;
      ports[to + s] = right[from] + y;
      if (from === "REQ" || from === "SEND") connect(root, link, wire);
      else connect(root, wire, link);
    }
  }
  p.circuits.sharedBus!.design = { symbol: "", ports: pins(ports, "l") };
  root.parts.push({
    id: "ram",
    kind: "chip",
    rot: 0,
    x: 64,
    y: 0,
    props: { circuit: "sharedBus" },
  });
  p.main = "duo";
  p.circuits.duo = root;
  p.name = "RV32I · Shared memory";
  return duoProgram(p, duoLessons[0]!);
}
export function busOptions(p: Project) {
  const on = (sheet: string, id: string) =>
    Number(p.circuits[sheet]?.parts.find((q) => q.id === id)?.props.value) === 1;
  return { coherent: on("sharedBus", "coherent"), first: on("busGrant", "first") ? "B" : "A" };
}
export function changeBus(p: Project, option: { coherent: boolean } | { first: Side }) {
  const [sheet, key, value] =
    "coherent" in option
      ? (["sharedBus", "coherent", +option.coherent] as const)
      : (["busGrant", "first", Number(option.first === "B")] as const);
  const c = p.circuits[sheet]!;
  const parts = c.parts.map((q) => (q.id === key ? { ...q, props: { ...q.props, value } } : q));
  return { ...p, circuits: { ...p.circuits, [sheet]: { ...c, parts } } };
}

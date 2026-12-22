import type { Circuit, Project, Wire } from "../model/types";
import { buildUnit } from "./processor";
import { stageIds, isPipelineCpu } from "./pipelineCpu";

export const depths = [5, 6, 7, 8] as const;
export type Depth = (typeof depths)[number];
const bufferId = (i: number) => "fetchBuffer" + i;
const definition = "instructionBuffer";
const stages = depths.map((size) => {
  const range = Array.from({ length: size - 5 }, (_, i) => i + 1);
  return {
    ids: ["ifetch", ...range.map(bufferId), ...stageIds.slice(1)] as string[],
    labels: ["IF", ...range.map((i) => "B" + i), "ID", "EX", "MEM", "WB"],
    names: [
      "Fetch",
      ...range.map((i) => "Buffer " + i),
      "Decode",
      "Execute",
      "Memory",
      "Write back",
    ],
    ex: size - 3,
  };
});
export function stageLayout(root: Circuit) {
  let n = 0;
  while (
    n < 3 &&
    root.parts.some((q) => q.id === bufferId(n + 1) && q.props.circuit === definition)
  )
    n++;
  return stages[n]!;
}

function createBuffer(project: Project) {
  buildUnit(
    project,
    definition,
    "Fetch buffer",
    "#365dd6",
    { CLEAR: 1, ADDRESS: 8, INST: 32, CLK: 1, HOLD: 1 },
    { PC: 8, IR: 32, TICK: 1 },
    (n) => {
      const enabled = n.inv("HOLD.o");
      n.add("const", { bits: 1, value: 1 }, "flush");
      const clear = n.gate("and", ["CLEAR.o", "flush.o"]);
      function latch(id: string, source: string, width: number) {
        n.add("reg", { bits: width }, id);
        n.wire(n.mux([source, n.k(0, width)], clear, width), id + ".d");
        n.wire("CLK.o", id + ".clk");
        n.wire(enabled, id + ".en");
        return id + ".q";
      }
      return {
        PC: latch("Address", "ADDRESS.o", 8),
        IR: latch("Instruction", "INST.o", 32),
        TICK: "CLK.o",
      };
    },
  );
  const buffer = project.circuits[definition]!;
  buffer.face = "code";
  const coords: Record<string, [number, number]> = {
    CLEAR: [0, 0],
    flush: [13, 4],
    k1: [22, 0],
    ADDRESS: [0, 11],
    INST: [0, 24],
    HOLD: [0, 34],
    CLK: [0, 42],
    k0: [15, 34],
    k2: [21, 13],
    k3: [34, 10],
    k4: [21, 26],
    k5: [34, 23],
    Address: [54, 10],
    Instruction: [54, 23],
    PC: [73, 11],
    IR: [73, 24],
    TICK: [73, 42],
  };
  for (const part of buffer.parts) {
    if (part.kind === "reg") part.label = part.id;
    if (part.id === "flush") part.label = "Flush";
    [part.x, part.y] = coords[part.id]!;
  }
}

function links(i: number): Wire[] {
  const id = bufferId(i);
  const prev = i === 1 ? "ifetch" : bufferId(i - 1);
  return [
    [prev, "IR", "INST"],
    [prev, "PC", "ADDRESS"],
    [prev, "TICK", "CLK"],
    ["alu", "TAKE", "CLEAR"],
    ["decode", "STALL", "HOLD"],
  ].map(([part, pin, target]) => ({
    id: id + "To" + target,
    from: { part: part!, pin: pin! },
    to: { part: id, pin: target! },
  }));
}

// Insert only on the fetch/decode boundary. The original stage definitions,
// extra probes, ROM edits and custom buffer internals belong to the user.
export function changeDepth(p: Project, size: Depth): Project {
  if (!isPipelineCpu(p) || !depths.includes(size)) throw Error("Open the pipelined MIPS first.");
  const c = p.circuits[p.main]!,
    old = stageLayout(c).ids.length - 5,
    count = size - 5;
  if (count === old) return p;
  const project = { ...p, circuits: { ...p.circuits } };
  if (!project.circuits[definition]) createBuffer(project);
  const prior = old ? bufferId(old) : "ifetch",
    last = count ? bufferId(count) : "ifetch";
  const feeds = new Set(
    [
      ["IR", "INST"],
      ["PC", "PC"],
      ["TICK", "CLK"],
    ].map(([pin, to]) => {
      const wire = c.wires.find(
        (w) =>
          w.from.part === prior && w.from.pin === pin && w.to.part === "decode" && w.to.pin === to,
      );
      if (!wire) throw Error("Reconnect " + prior + "." + pin + " to Decode before resizing.");
      return wire.id;
    }),
  );
  const removed = new Set(
    Array.from({ length: Math.max(0, old - count) }, (_, i) => bufferId(count + 1 + i)),
  );
  const retained = c.wires.filter((w) => {
    if (feeds.has(w.id)) return true;
    if (!removed.has(w.to.part) && !removed.has(w.from.part)) return true;
    if (removed.has(w.to.part) && w.id === w.to.part + "To" + w.to.pin) return false;
    throw Error("Move the extra wire on " + w.from.part + " before removing that stage.");
  });
  const delta = (count - old) * 33;
  const fetch = c.parts.find((q) => q.id === "ifetch")!;
  const parts = c.parts
    .filter((q) => !removed.has(q.id))
    .map((q) => (q.x > fetch.x + 33 * old ? { ...q, x: q.x + delta } : q));
  const wires = retained.map((w) =>
    feeds.has(w.id) ? { ...w, from: { ...w.from, part: last }, via: undefined } : w,
  );
  for (let i = old + 1; i <= count; i++) {
    if (parts.some((q) => q.id === bufferId(i)))
      throw Error("A part already uses the buffer name.");
    parts.splice(parts.indexOf(fetch) + i, 0, {
      id: bufferId(i),
      kind: "chip",
      rot: 0,
      x: fetch.x + i * 33,
      y: fetch.y,
      props: { circuit: definition },
    });
    wires.push(...links(i));
  }
  project.circuits[p.main] = { ...c, parts, wires };
  return project;
}

export function setFlush(p: Project, enabled: boolean) {
  const buffer = p.circuits[definition];
  if (!buffer || !buffer.parts.some((q) => q.id === "flush" && q.kind === "const"))
    throw Error("Add a fetch buffer first.");
  const parts = buffer.parts.map((q) =>
    q.id === "flush" ? { ...q, props: { ...q.props, value: Number(enabled) } } : q,
  );
  return { ...p, circuits: { ...p.circuits, [definition]: { ...buffer, parts } } };
}

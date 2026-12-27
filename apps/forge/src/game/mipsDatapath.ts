import { datapathExamples } from "./labMarkers";
import type { Circuit, PinRef } from "../model/types";
import { buildMips, mipsExamples } from "./mips";

export { datapathExamples } from "./labMarkers";

export { isMipsDatapath } from "./machineIdentity";

// Unpack the three stage wrappers. Retain the real register file and reusable
// functions. Changing the teaching CPU's wiring changes this board too.
export function buildMipsDatapath(program?: number[]) {
  const project = buildMips(program);
  mipsExamples.delete(project);
  datapathExamples.add(project);
  const { circuits } = project;
  const main = circuits[project.main]!;
  const board: Circuit = { id: main.id, name: "Datapath", parts: [], wires: [], notes: [] };
  const stages = new Set(["fetch", "execute", "data"]);
  const layout: Record<string, [number, number]> = {
    pc: [6, 24],
    clock: [0, 36],
    program: [19, 23],
    address: [14, 45],
    PC: [25, 45],
    k0: [16, 8],
    k1: [23, 6],
    offset: [33, 14],
    k2: [47, 9],
    k3: [75, 4],
    bank: [38, 21],
    fields: [39, 41],
    branch: [66, 16],
    arithmetic: [66, 31],
    index: [85, 35],
    ram: [100, 35],
    writeback: [72, 55],
  };
  const idFor = (scope: string, id: string) => (scope === "data" && id === "k0" ? "writeback" : id);
  function driver(scope: string, part: string, pin: string): PinRef {
    const c = circuits[scope]!;
    const { from } = c.wires.find((w) => w.to.part === part && w.to.pin === pin)!;
    if (scope === main.id && from.part === "bank" && (from.pin === "WORD" || from.pin === "CLK"))
      return driver("bank", from.pin, "i");
    if (scope === main.id && stages.has(from.part)) return driver(from.part, from.pin, "i");
    if (c.pinOrder?.inputs.includes(from.part)) return driver(main.id, scope, from.part);
    return { part: idFor(scope, from.part), pin: from.pin };
  }
  for (const scope of [main.id, ...stages]) {
    const circuit = circuits[scope]!;
    for (const part of circuit.parts) {
      if (
        stages.has(part.id) ||
        circuit.pinOrder?.inputs.includes(part.id) ||
        (circuit.pinOrder?.outputs.includes(part.id) && part.id !== "PC")
      )
        continue;
      const id = idFor(scope, part.id);
      const [x, y] = layout[id]!;
      if (id === "PC") part.props = { bits: 32, format: "dec" };
      board.parts.push({ ...part, id, x, y, rot: id === "writeback" ? 2 : 0 });
      if (part.kind === "chip") delete circuits[String(part.props.circuit)]!.face;
      for (const { to } of circuit.wires) {
        if (to.part !== part.id) continue;
        const from = driver(scope, to.part, to.pin);
        board.wires.push({ id: "w" + board.wires.length, from, to: { part: id, pin: to.pin } });
      }
    }
  }
  // With no stage boundaries, split the clock and instruction at their sources.
  const bank = circuits.bank!;
  const passthrough = new Set(["WORD", "CLK"]);
  bank.parts = bank.parts.filter((p) => !passthrough.has(p.id));
  bank.wires = bank.wires.filter((w) => !passthrough.has(w.to.part));
  bank.pinOrder!.outputs = bank.pinOrder!.outputs.filter((id) => !passthrough.has(id));
  // The three control lines approach the ALU together. Leave the outer edge
  // for the clock so it can reach RAM without cutting through the operand buses.
  function route(part: string, pin: string, ...turns: [number, number][]) {
    board.wires.find((w) => w.to.part === part && w.to.pin === pin)!.via = turns.map(([x, y]) => ({
      x,
      y,
    }));
  }
  route("pc", "d", [81, 7], [81, 0], [3, 0], [3, 25]);
  route("ram", "d", [97, 28], [97, 38]);
  route("ram", "we", [80, 50], [80, 40]);
  route("fields", "WORD", [35, 25], [35, 46]);
  route("bank", "TICK", [32, 37], [32, 27]);
  route("bank", "WD", [37, 58], [37, 29]);
  route("ram", "clk", [6, 37], [6, 64], [97, 64], [97, 42]);
  route("branch", "A", [59, 26], [59, 17]);
  route("branch", "B", [62, 28], [62, 19]);
  route("branch", "OP", [56, 42], [56, 36], [64, 36], [64, 21]);
  route("arithmetic", "A", [59, 26], [59, 32]);
  route("arithmetic", "B", [57, 28], [57, 34]);
  route("arithmetic", "OP", [56, 42], [56, 36]);
  route("arithmetic", "FN", [59, 44], [59, 38]);
  route("arithmetic", "IMM", [62, 46], [62, 40]);
  route("writeback", "d0", [82, 36], [82, 59]);
  circuits.offset!.glyph = "IMM";
  circuits.byteAddress!.glyph = "×4";
  circuits.wordIndex!.glyph = "÷4";
  circuits.arithmetic!.name = "ALU";
  for (const id of stages) delete circuits[id];
  // Start a new geometry cache for the compact packages.
  project.circuits = { ...circuits, [main.id]: board };
  project.name = "MIPS datapath";
  return project;
}

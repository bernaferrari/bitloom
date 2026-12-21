import type { Project } from "../model/types";
import type { Words } from "./cpuSolutions";
import { buildUnit } from "./processor";

// A point always belongs to a named part or to the part driving a returned
// terminal. Adding a gate never renumbers the following layout instructions.
type Point = [number, number, string?];
type Place = (terminal: string, ...point: Point) => string;
type Ports = Record<string, number>;
function unit(
  project: Project,
  id: string,
  name: string,
  face: "code" | "bank" | "math",
  inputs: Ports,
  outputs: Ports,
  io: Record<string, Point>,
  build: (n: Words, place: Place) => Record<string, string>,
) {
  const positions = new Map(Object.entries(io));
  const place: Place = (terminal, ...point) => {
    positions.set(terminal.split(".")[0]!, point);
    return terminal;
  };
  const color = face === "code" ? "#5267ea" : face === "math" ? "#bd6814" : "#098b81";
  buildUnit(project, id, name, color, inputs, outputs, (n) => build(n, place));
  const chip = project.circuits[id]!;
  chip.face = face;
  for (const p of chip.parts) {
    const point = positions.get(p.id);
    if (!point) throw new Error("Missing position for " + id + "." + p.id);
    [p.x, p.y] = point;
    if (point[2]) p.label = point[2];
  }
  return chip;
}

export function buildWordParts(project: Project) {
  unit(
    project,
    "byteAddress",
    "Byte address",
    "code",
    { INDEX: 8 },
    { PC: 32 },
    { INDEX: [0, 2], PC: [60, 0] },
    (n, at) => {
      const b = n.split("INDEX.o", 8);
      at(b[0]!, 17, 2);
      const low = at(n.k(0, 1), 26, -5);
      const high = at(n.k(0, 1), 26, 18);
      return { PC: at(n.merge([low, low, ...b, ...Array(22).fill(high)]), 44, 0) };
    },
  );
  unit(
    project,
    "extend",
    "Sign extend",
    "code",
    { WORD: 32 },
    { IMM: 32 },
    { WORD: [0, 0], IMM: [59, 0] },
    (n, at) => {
      const b = n.split("WORD.o", 32);
      at(b[0]!, 18, 0);
      return { IMM: at(n.merge([...b.slice(0, 16), ...Array(16).fill(b[15]!)]), 42, 0) };
    },
  );
  for (const [id, name, start] of [
    ["wordIndex", "Word index", 2],
    ["offset", "Branch offset", 0],
  ] as const) {
    unit(
      project,
      id,
      name,
      "code",
      { WORD: 32 },
      { INDEX: 8 },
      { WORD: [0, 0], INDEX: [53, start] },
      (n, at) => {
        const b = n.split("WORD.o", 32);
        at(b[0]!, 17, 0);
        return { INDEX: at(n.merge(b.slice(start, start + 8)), 38, start) };
      },
    );
  }
}

export function buildRegisterSlice(project: Project) {
  // Place the mergers opposite their source bits. These short parallel
  // traces are the actual bit order, including the unused shift amount.
  const indices = unit(
    project,
    "indices",
    "Register fields",
    "code",
    { IR: 32 },
    { FN: 6, RD: 5, RT: 5, RS: 5, OP: 6 },
    { IR: [0, 1] },
    (n, at) => {
      const b = n.split("IR.o", 32);
      at(b[0]!, 18, 1);
      function field(name: string, start: number, width: number) {
        at(name, 55, 1 + start);
        return at(
          n.merge(b.slice(start, start + width)),
          start === 16 || start === 26 ? 39 : 30,
          1 + start,
        );
      }
      return {
        FN: field("FN", 0, 6),
        RD: field("RD", 11, 5),
        RT: field("RT", 16, 5),
        RS: field("RS", 21, 5),
        OP: field("OP", 26, 6),
      };
    },
  );

  indices.pinOrder!.outputs = ["FN", "OP", "RT", "RD", "RS"];
  unit(
    project,
    "permission",
    "Write rule",
    "math",
    { FN: 6, OP: 6 },
    { ENABLE: 1, USE_RD: 1 },
    { FN: [-14, 2], OP: [-14, 47], ENABLE: [83, 41], USE_RD: [83, 65] },
    (n, at) => {
      function eq(src: string, value: number, y: number) {
        const fixed = n.add("const", {
          value,
          bits: 6,
          display: "bank",
          mipsField: src === "FN.o" ? "funct" : "opcode",
        });
        return at(n.cmp(src, at(fixed + ".o", 13, y + 2), 6).eq, 28, y);
      }
      const valid = at(
        n.any(
          [33, 35, 36, 37, 38].map((code, i) =>
            eq("FN.o", code, 2 + i * 8),
          ),
        ),
        43,
        14,
        "Valid function",
      );
      const r = eq("OP.o", 0, 42);
      const write = at(n.gate("and", [valid, r]), 57, 30, "Write RD");
      const enable = at(
        n.any([write, eq("OP.o", 9, 50), eq("OP.o", 35, 58)]),
        71,
        39,
        "Write",
      );
      return { ENABLE: enable, USE_RD: r };
    },
  );

  // Both one-bit results fit in the chip’s live readout with these labels.
  for(const part of project.circuits.permission!.parts){
    if(part.id==="ENABLE")part.label="WE";
    if(part.id==="USE_RD")part.label="Use RD";
  }
  // The very same selector is used for both reads and the write.
  unit(
    project,
    "selectBank",
    "Bank select",
    "bank",
    { ADDR: 5, ID: 2 },
    { ROW: 3, HIT: 1 },
    { ADDR: [0, 0], ID: [0, 15], ROW: [55, 0], HIT: [55, 12] },
    (n, at) => {
      const b = n.split("ADDR.o", 5);
      at(b[0]!, 13, 0);
      const row = at(n.merge(b.slice(0, 3)), 24, 0, "Local row");
      const bank = at(n.merge(b.slice(3)), 29, 8, "Bank");
      const hit = at(n.cmp(bank, "ID.o", 2).eq, 43, 11, "Match");
      return { ROW: row, HIT: hit };
    },
  );

  unit(
    project,
    "access",
    "Register control",
    "bank",
    { IR: 32, ID: 2 },
    { WE: 1, W: 3, RA: 3, ENA: 1, RB: 3, ENB: 1 },
    {
      IR: [0, 13],
      ID: [37, 74],
      WE: [112, 5],
      W: [112, 17],
      RA: [112, 42],
      ENA: [112, 44],
      RB: [112, 69],
      ENB: [112, 71],
    },
    (n, at) => {
      const fields = at(n.add("chip", { circuit: "indices" }, "fields"), 16, 2);
      n.wire("IR.o", fields + ".IR");
      const rule = at(n.add("chip", { circuit: "permission" }, "rule"), 43, -24);
      for (const pin of ["OP", "FN"]) n.wire(fields + "." + pin, rule + "." + pin);
      const dest = at(
        n.mux([fields + ".RT", fields + ".RD"], rule + ".USE_RD", 5),
        51,
        12,
        "Destination",
      );
      const zero = at(n.cmp(dest, at(n.k(0, 5), 58, 3), 5).eq, 68, 1, "$0");
      const nonzero = at(n.inv(zero), 79, 2);
      function select(id: string, x: number, y: number, addr: string) {
        const pick = at(
          n.add("chip", { circuit: "selectBank" }, id),
          x,
          y,
          id === "write" ? "Write" : id === "readA" ? "Read A" : "Read B",
        );
        n.wire(addr, pick + ".ADDR");
        n.wire("ID.o", pick + ".ID");
        return pick;
      }
      const w = select("write", 72, 8, dest);
      const a = select("readA", 72, 33, fields + ".RS");
      const b = select("readB", 72, 60, fields + ".RT");
      const we = at(n.gate("and", [rule + ".ENABLE", nonzero, w + ".HIT"]), 99, 4, "Write enable");
      return {
        WE: we,
        W: w + ".ROW",
        RA: a + ".ROW",
        ENA: a + ".HIT",
        RB: b + ".ROW",
        ENB: b + ".HIT",
      };
    },
  );

  // The two multiplexers share one set of input buses. A separate sheet
  // keeps their fan-out away from the clock and write-enable lines.
  const rows = Array.from({ length: 8 }, (_, i) => "R" + i);
  unit(
    project,
    "reads",
    "Read ports",
    "bank",
    { ...Object.fromEntries(rows.map((r) => [r, 32])), RA: 3, ENA: 1, RB: 3, ENB: 1 },
    { A: 32, B: 32 },
    { RA: [43, 22], ENA: [43, 26], RB: [0, 56], ENB: [0, 60], A: [73, 8], B: [73, 42] },
    (n, at) => {
      rows.forEach((r, i) => at(r, 0, 1 + i * 2));
      function read(key: string, y: number) {
        const mux = at(
          n.add("mux", { bits: 32, sel: 3, enable: 1 }, "read" + key),
          56,
          y,
          "Read " + key,
        );
        rows.forEach((r, i) => n.wire(r + ".o", mux + ".d" + i));
        n.wire("R" + key + ".o", mux + ".s");
        n.wire("EN" + key + ".o", mux + ".en");
        return mux + ".o";
      }
      return { A: read("A", 0), B: read("B", 34) };
    },
  );
  for (const w of project.circuits.reads!.wires) {
    if (w.to.part === "readB" && w.to.pin.startsWith("d")) {
      const i = Number(w.to.pin.slice(1)),
        x = 39 - i * 3;
      w.via = [
        { x, y: 2 + i * 2 },
        { x, y: 36 + i * 2 },
      ];
    }
  }
  const slice = unit(
    project,
    "slice",
    "Register × 8",
    "bank",
    { IR: 32, ID: 2, TICK: 1, WD: 32 },
    { A: 32, B: 32 },
    { IR: [0, 33], ID: [0, 37], WD: [38, -5], TICK: [49, 74], A: [122, 37], B: [122, 39] },
    (n, at) => {
      const ctl = at(n.add("chip", { circuit: "access" }, "control"), 15, 24);
      n.wire("IR.o", ctl + ".IR");
      n.wire("ID.o", ctl + ".ID");
      const enable = at(n.add("demux", { bits: 1, sel: 3 }, "enable"), 46, 26, "Write row");
      n.wire(ctl + ".WE", enable + ".i");
      n.wire(ctl + ".W", enable + ".s");
      const lines = Array.from({ length: 8 }, (_, i) => {
        const reg = at(n.add("reg", { bits: 32 }, "r" + i), 72, i * 10, "R" + i);
        n.wire(enable + ".o" + i, reg + ".en");
        n.wire("TICK.o", reg + ".clk");
        n.wire("WD.o", reg + ".d");
        return reg + ".q";
      });
      const read = at(n.add("chip", { circuit: "reads" }, "read"), 94, 26);
      lines.forEach((line, i) => n.wire(line, read + ".R" + i));
      for (const pin of ["RA", "ENA", "RB", "ENB"]) n.wire(ctl + "." + pin, read + "." + pin);
      return { A: read + ".A", B: read + ".B" };
    },
  );
  for (const w of slice.wires) {
    const i = Number(w.to.part.slice(1));
    if (w.from.part === "WD")
      w.via = [
        { x: 64, y: -4 },
        { x: 64, y: 10 * i + 1 },
      ];
    if (w.from.part === "TICK" && i < 7)
      w.via = [
        { x: 68, y: 75 },
        { x: 68, y: 10 * i + 5 },
      ];
    if (w.from.part.startsWith("r") && w.to.part === "read") {
      const row = Number(w.from.part.slice(1));
      const x = 79 + 2 * (row < 4 ? 3 - row : row - 4);
      w.via = [
        { x, y: 1 + 10 * row },
        { x, y: 27 + 2 * row },
      ];
    }
    if (w.from.part === "enable") {
      const x = 52 + Math.min(i, 7 - i) * 3;
      w.via = [
        { x, y: 28 + 2 * i },
        { x, y: 3 + 10 * i },
      ];
    }
    if (w.from.part === "control" && w.to.part === "read") {
      const j = ["RA", "ENA", "RB", "ENB"].indexOf(w.from.pin);
      const x = 43 - j * 2,
        y = 80 + j * 3,
        end = 86 + j * 2;
      w.via = [
        { x, y: 34 + j * 2 },
        { x, y },
        { x: end, y },
        { x: end, y: 43 + 2 * j },
      ];
    }
    if (w.from.pin === "W")
      w.via = [
        { x: 44, y: 32 },
        { x: 44, y: 47 },
        { x: 48, y: 47 },
      ];
    if (w.from.pin === "WE")
      w.via = [
        { x: 45, y: 30 },
        { x: 45, y: 35 },
      ];
  }
  // Keep four instances compact in the parent register file.
  delete slice.face;
  slice.glyph = "R×8";
}

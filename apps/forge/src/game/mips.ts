import { mipsExamples } from "./labMarkers";
import { rOps, iOps } from "./mipsCodes";
import { buildRegisterSlice, buildWordParts } from "./mipsRegisters";
import type { Circuit, Project } from "../model/types";
import { uid } from "../state/store";
import type { Engine } from "../sim/engine";
import type { Words } from "./cpuSolutions";
import { buildUnit } from "./processor";

export function isMips(project: Project) {
  return ["fetch", "bank", "execute", "data"].every(
    (id) =>
      project.circuits[id] &&
      project.circuits[project.main]?.parts.some(
        (p) => p.kind === "chip" && p.id === id && p.props.circuit === id,
      ),
  );
}

export { mipsExamples } from "./labMarkers";
// 32-bit single-cycle teaching subset. No delay slot. Both memories
// address 256 aligned words. The low two byte-address bits are discarded.
export const sumProgram = [
  0x24080005, 0x24090000, 0x01284821, 0x2508ffff, 0x1500fffd, 0xac090000, 0x8c0a0000, 0x1000ffff,
];
const field = (n: Words, b: string[], start: number, width: number) =>
  n.merge(b.slice(start, start + width));
const matches = (n: Words, word: string, v: number) => n.cmp(word, n.k(v, 6), 6).eq;
const opcode = (n: Words, b: string[]) => field(n, b, 26, 6);

export function buildMips(program = sumProgram) {
  const main: Circuit = { id: "main", name: "Mini MIPS", parts: [], wires: [], notes: [] };
  const project: Project = {
    id: uid("p_"),
    main: main.id,
    circuits: { main },
    name: "Mini MIPS · 32-bit",
    updatedAt: Date.now(),
  };
  function stage(
    id: string,
    name: string,
    face: NonNullable<Circuit["face"]>,
    color: string,
    inputs: Record<string, number>,
    outputs: Record<string, number>,
    build: (n: Words) => Record<string, string>,
  ) {
    buildUnit(project, id, name, color, inputs, outputs, build);
    const chip = project.circuits[id]!;
    chip.face = face;
    main.parts.push({
      id,
      x: main.parts.length * 28,
      y: 0,
      rot: 0,
      kind: "chip",
      props: { circuit: id },
    });
    return chip;
  }
  buildWordParts(project);
  stage(
    "fetch",
    "Instruction",
    "code",
    "#5267ea",
    { TAKE: 1 },
    { IR: 32, TICK: 1, PC: 32 },
    (n) => {
      const clock = n.add("clock", {}, "clock");
      const count = n.add("reg", { bits: 8 }, "pc");
      const rom = n.add(
        "rom",
        { addr: 8, bits: 32, data: program.map((v) => v.toString(16).padStart(8, "0")).join(" ") },
        "program",
      );
      n.wire(count + ".q", rom + ".a");
      const offset = n.add("chip", { circuit: "offset" }, "offset");
      const address = n.add("chip", { circuit: "byteAddress" }, "address");
      n.wire(rom + ".q", offset + ".WORD");
      n.wire(count + ".q", address + ".INDEX");
      const next = n.adder(count + ".q", n.k(1, 8));
      const dest = n.adder(next, offset + ".INDEX");
      n.wire(n.mux([next, dest], "TAKE.o", 8), count + ".d");
      n.wire(clock + ".o", count + ".clk");
      return {
        IR: rom + ".q",
        TICK: clock + ".o",
        PC: address + ".PC",
      };
    },
  );
  // Each instance owns eight physical registers. The address selects
  // exactly one group on each read port and only the addressed write.
  buildRegisterSlice(project);
  const bank = stage(
    "bank",
    "Registers",
    "bank",
    "#098b81",
    { IR: 32, TICK: 1, WD: 32 },
    { A: 32, B: 32, WORD: 32, CLK: 1 },
    (n) => {
      const groups = Array.from({ length: 4 }, (_, i) => {
        const block = n.add("chip", { circuit: "slice" }, "file" + i);
        n.wire(n.k(i, 2), block + ".ID");
        for (const pin of ["IR", "TICK", "WD"]) n.wire(pin + ".o", block + "." + pin);
        return block;
      });
      return {
        A: n.gate(
          "or",
          groups.map((id) => id + ".A"),
          32,
        ),
        B: n.gate(
          "or",
          groups.map((id) => id + ".B"),
          32,
        ),
        WORD: "IR.o",
        CLK: "TICK.o",
      };
    },
  );
  for (const p of bank.parts) {
    const i = Number(p.id.slice(-1));
    if (p.kind === "chip") {
      p.x = 28;
      p.y = i * 15;
      p.label = "$" + i * 8 + " – $" + (i * 8 + 7);
    } else if (p.kind === "const") {
      p.x = 18;
      p.y = i * 15 + 2;
    } else if (p.kind === "or") {
      p.x = 53;
      p.y = p.id === "k4" ? 10 : 35;
    } else if (p.kind === "probe") {
      p.x = 66;
      p.y = ({ A: 12, B: 37, WORD: -9, CLK: 61 } as Record<string, number>)[p.id]!;
    } else {
      p.y = ({ IR: -9, TICK: 61, WD: 28 } as Record<string, number>)[p.id]!;
    }
  }
  buildUnit(
    project,
    "fields",
    "Decode",
    "#5267ea",
    { WORD: 32 },
    { OP: 6, FN: 6, IMM: 32, LOAD: 1, STORE: 1 },
    (n) => {
      const b = n.split("WORD.o", 32);
      const op = opcode(n, b);
      const extend = n.add("chip", { circuit: "extend" }, "extend");
      n.wire("WORD.o", extend + ".WORD");
      return {
        OP: op,
        FN: field(n, b, 0, 6),
        IMM: extend + ".IMM",
        LOAD: matches(n, op, 35),
        STORE: matches(n, op, 43),
      };
    },
  );
  project.circuits.fields!.face = "code";
  buildUnit(project, "branch", "Branch", "#098b81", { A: 32, B: 32, OP: 6 }, { TAKE: 1 }, (n) => {
    const eq = n.cmp("A.o", "B.o", 32).eq;
    return {
      TAKE: n.any([
        n.gate("and", [matches(n, "OP.o", 4), eq]),
        n.gate("and", [matches(n, "OP.o", 5), n.inv(eq)]),
      ]),
    };
  });
  project.circuits.branch!.face = "math";
  buildUnit(
    project,
    "arithmetic",
    "Arithmetic",
    "#d37b19",
    { A: 32, B: 32, OP: 6, FN: 6, IMM: 32 },
    { Y: 32 },
    (n) => {
      const a = "A.o",
        v = "B.o";
      const sum = n.adder(a, v, 32);
      const diff = n.adder(a, n.inv(v, 32), 32, n.k(1, 1));
      const and = n.gate("and", [a, v], 32);
      const or = n.gate("or", [a, v], 32);
      const xor = n.gate("xor", [a, v], 32);
      // Supported R functions 33, 35, 36, 37 and 38 have distinct low
      // three bits. Write rule separately validates the full six-bit code.
      const select = field(n, n.split("FN.o", 6), 0, 3);
      const value = n.mux([sum, sum, sum, diff, and, or, xor, n.k(0, 32)], select, 32);
      return { Y: n.mux([n.adder(a, "IMM.o", 32), value], matches(n, "OP.o", 0), 32) };
    },
  );
  project.circuits.arithmetic!.face = "math";
  stage(
    "execute",
    "Execute",
    "math",
    "#d37b19",
    { A: 32, B: 32, WORD: 32, CLK: 1 },
    { TAKE: 1, Y: 32, DATA: 32, LOAD: 1, STORE: 1, TICK: 1 },
    (n) => {
      const fields = n.add("chip", { circuit: "fields" }, "fields");
      const branch = n.add("chip", { circuit: "branch" }, "branch");
      const arithmetic = n.add("chip", { circuit: "arithmetic" }, "arithmetic");
      n.wire("WORD.o", fields + ".WORD");
      for (const block of [branch, arithmetic]) {
        for (const pin of ["A", "B"]) n.wire(pin + ".o", block + "." + pin);
        n.wire(fields + ".OP", block + ".OP");
      }
      for (const pin of ["IMM", "FN"]) n.wire(fields + "." + pin, arithmetic + "." + pin);
      return {
        TAKE: branch + ".TAKE",
        Y: arithmetic + ".Y",
        DATA: "B.o",
        LOAD: fields + ".LOAD",
        STORE: fields + ".STORE",
        TICK: "CLK.o",
      };
    },
  );
  stage(
    "data",
    "Memory",
    "memory",
    "#b052a9",
    { Y: 32, DATA: 32, LOAD: 1, STORE: 1, TICK: 1 },
    { WD: 32 },
    (n) => {
      const ram = n.add("ram", { addr: 8, bits: 32 }, "ram");
      const index = n.add("chip", { circuit: "wordIndex" }, "index");
      n.wire("Y.o", index + ".WORD");
      n.wire(index + ".INDEX", ram + ".a");
      n.wire("DATA.o", ram + ".d");
      n.wire("STORE.o", ram + ".we");
      n.wire("TICK.o", ram + ".clk");
      return { WD: n.mux(["Y.o", ram + ".q"], "LOAD.o", 32) };
    },
  );
  function wire(a: string, key: string, b: string, pin = key, via?: [number, number][]) {
    main.wires.push({
      id: "w" + main.wires.length,
      from: { part: a, pin: key },
      to: { part: b, pin },
      via: via?.map(([x, y]) => ({ x, y })),
    });
  }
  for (const k of ["IR", "TICK"]) wire("fetch", k, "bank");
  for (const k of ["A", "B", "WORD", "CLK"]) wire("bank", k, "execute");
  for (const k of ["Y", "DATA", "LOAD", "STORE", "TICK"]) wire("execute", k, "data");
  wire("execute", "TAKE", "fetch", "TAKE", [
    [79, 6],
    [79, -7],
    [-4, -7],
    [-4, 11],
  ]);
  wire("data", "WD", "bank", "WD", [
    [108, 11],
    [108, 29],
    [24, 29],
    [24, 13],
  ]);
  placeStages(project);
  for (const c of Object.values(project.circuits)) {
    for (const part of c.parts) {
      if (part.kind === "probe" && part.props.bits === 32) {
        part.props.format = "hex";
        part.props.size = "wide";
      }
    }
  }
  main.wires.find((w) => w.from.pin === "TAKE")!.label = "Branch";
  main.wires.find((w) => w.from.pin === "WD")!.label = "Write back";
  mipsExamples.add(project);
  return project;
}

// Both layouts expose the same signals. The unpacked CPU has no stage wrapper pins.
export function mipsNets(e: Engine) {
  const flat = !!e.nodeAt("program");
  return {
    ir: flat ? e.netAt("program", "q", "out") : e.netAt("fetch", "IR", "out"),
    pc: flat ? e.netAt("address", "PC", "out") : e.netAt("fetch", "PC", "out"),
    take: flat ? e.netAt("branch", "TAKE", "out") : e.netAt("execute", "TAKE", "out"),
    result: flat ? e.netAt("arithmetic", "Y", "out") : e.netAt("execute", "Y", "out"),
    wd: e.netAt("bank", "WD", "in"),
  };
}

export function sampleMips(e: Engine) {
  const nets = mipsNets(e);
  const read = (net: number) => {
    const value = e.value(net, 32);
    return value.u ? null : value.v >>> 0;
  };
  const registers = Array.from({ length: 32 }, (_, i) => {
    if (!i) return 0;
    const q = e.value(e.nodeByKey.get("bank/file" + (i >>> 3) + "/r" + (i % 8))?.outs[0] ?? -1, 32);
    return q.u ? null : q.v >>> 0;
  });
  return {
    registers,
    ir: read(nets.ir),
    pc: read(nets.pc),
    a: read(e.netAt("bank", "A", "out")),
    b: read(e.netAt("bank", "B", "out")),
    result: read(nets.result),
    take: read(nets.take),
    wd: read(nets.wd),
  };
}

export function mipsDetails(frame: ReturnType<typeof sampleMips>) {
  const explain = explainMips(frame);
  const decoded = frame.ir === null ? null : instruction(frame.ir);
  const dest =
    !decoded || explain.error
      ? 0
      : decoded.op === 0
        ? decoded.rd
        : decoded.op === 9 || decoded.op === 35
          ? decoded.rt
          : 0;
  const op = decoded?.op;
  const branch = op === 4 || op === 5;
  const memory = op === 35 || op === 43;

  const stages: Record<string, string> = {
    fetch: "PC " + (frame.pc ?? "X"),
    bank: "A " + (frame.a ?? "X") + (op === 9 || op === 35 ? "" : "  B " + (frame.b ?? "X")),
    execute: branch
      ? frame.take === null
        ? "Unknown"
        : frame.take
          ? "Taken"
          : "Not taken"
      : (memory ? "Address " : "Result ") + (frame.result ?? "X"),
    data: explain.error
      ? "Check"
      : branch
        ? "Idle"
        : op === 43
          ? "Store " + (frame.b ?? "X")
          : dest
            ? (op === 35 ? "Load " : "") + registerName(dest) + " ← " + (frame.wd ?? "X")
            : "No write",
  };

  return { explain, dest, stages };
}

export const registerName = (index: number) =>
  index === 0 ? "$0" : index >= 8 && index <= 15 ? "$t" + (index - 8) : "$" + index;
export function instruction(word: number) {
  const op = word >>> 26,
    fn = word & 63,
    rs = (word >>> 21) & 31,
    rt = (word >>> 16) & 31,
    rd = (word >>> 11) & 31,
    imm = (word << 16) >> 16;
  const name = registerName;
  const mnemonic = (op === 0 ? rOps[fn] : iOps[op]) ?? ".word";
  const source = { port: "A", register: rs } as const;
  const other = { port: "B", register: rt } as const;
  const destination = { port: "write", register: op === 0 ? rd : rt } as const;
  const operands =
    mnemonic === ".word"
      ? [word.toString(16)]
      : op === 0
        ? [destination, ", ", source, ", ", other]
        : op === 9
          ? [destination, ", ", source, ", " + imm]
          : op === 4 || op === 5
            ? [source, ", ", other, ", " + imm]
            : [op === 35 ? destination : other, ", " + imm + "(", source, ")"];
  const args = operands
    .map((token) => (typeof token === "string" ? token : name(token.register)))
    .join("");
  return { op, rs, rt, rd, imm, mnemonic, args, fn, name, operands };
}

export function explainMips(frame: ReturnType<typeof sampleMips>) {
  if (frame.ir === null || frame.pc === null)
    return { error: true, text: "PC or instruction is unknown. Check the fetch unit." };
  const { op, rs, rt, rd, imm, mnemonic, fn, name } = instruction(frame.ir);
  if (mnemonic === ".word")
    return { error: true, text: "Unsupported instruction. Check the program ROM." };
  const a = frame.registers[rs],
    b = frame.registers[rt];
  if (a == null || frame.a !== a)
    return {
      error: true,
      text: "Read A should match " + name(rs) + ". Check the first register selector.",
    };
  if (op !== 9 && op !== 35 && (b == null || frame.b !== b))
    return {
      error: true,
      text: "Read B should match " + name(rt) + ". Check the second register selector.",
    };
  if (op === 4 || op === 5) {
    const take = Number(op === 4 ? a === b : a !== b);
    if (take !== frame.take)
      return { error: true, text: "Wrong branch decision. Check the comparator in Branch." };
    const pc = (frame.pc + 4 + (take ? imm * 4 : 0)) & 1023;
    return {
      text:
        pc === frame.pc
          ? "End of program. This branch stays at PC " + pc + "."
          : (take ? "Branch taken" : "Continue") + " → PC " + pc,
    };
  }
  const dest = op === 0 ? rd : rt;
  const rhs = op === 0 ? b! : imm;
  const sign =
    op !== 0
      ? "+"
      : (({ 35: "−", 36: "&", 37: "|", 38: "⊕" } as Record<number, string>)[fn] ?? "+");
  const expected =
    (sign === "+"
      ? a + rhs
      : sign === "−"
        ? a - rhs
        : sign === "&"
          ? a & rhs
          : sign === "|"
            ? a | rhs
            : a ^ rhs) >>> 0;
  if (frame.result !== expected)
    return {
      error: true,
      text: "ALU should produce " + expected + " but gives " + (frame.result ?? "X") + ".",
    };
  if (op === 43 || op === 35) {
    if (expected % 4 !== 0 || expected >= 1024)
      return { error: true, text: "Use an aligned word address from 0 to 1020." };
    return {
      text:
        op === 43
          ? "Store " + b + " in RAM at byte " + expected + "."
          : "Load " + (frame.wd ?? "X") + " from RAM into " + name(rt) + ".",
    };
  }
  if (frame.wd !== expected)
    return {
      error: true,
      text: "Write-back should carry " + expected + ". Check the memory selector.",
    };
  return {
    text:
      dest === 0
        ? "Writes to $0 are ignored."
        : name(dest) +
          " ← " +
          a +
          " " +
          (rhs < 0 ? "−" : sign) +
          " " +
          Math.abs(rhs) +
          " = " +
          expected,
  };
}

// Hand-place each functional group around its bus. k indices are the
// local insertion order of the primitives emitted by the netlist builder.
function placeStages(p: Project) {
  type Point = [number, number];
  function place(id: string, io: Record<string, Point>, logic: Point[]) {
    const c = p.circuits[id]!;
    for (const part of c.parts) {
      const spot = io[part.id] ?? logic[Number(part.id.slice(1))];
      if (spot) [part.x, part.y] = spot;
    }
  }
  place(
    "data",
    {
      Y: [0, 11],
      index: [20, 0],
      DATA: [0, 26],
      STORE: [0, 33],
      TICK: [0, 39],
      LOAD: [47, 41],
      ram: [54, 24],
      WD: [88, 26],
    },
    [[73, 24]],
  );
  for (const w of p.circuits.data!.wires) {
    if (w.to.part === "k0" && w.from.part === "Y")
      w.via = [
        { x: 15, y: 12 },
        { x: 15, y: -5 },
        { x: 67, y: -5 },
        { x: 67, y: 26 },
      ];
    if (w.from.part === "STORE")
      w.via = [
        { x: 46, y: 34 },
        { x: 46, y: 29 },
      ];
    if (w.from.part === "TICK")
      w.via = [
        { x: 50, y: 40 },
        { x: 50, y: 31 },
      ];
  }

  place(
    "fetch",
    {
      TAKE: [79, 42],
      clock: [0, 18],
      pc: [16, 14],
      program: [35, 13],
      offset: [46, 18],
      address: [35, 43],
      IR: [108, 14],
      TICK: [108, 69],
      PC: [108, 54],
    },
    [
      [29, 2],
      [36, 0],
      [79, 27],
      [93, 20],
    ],
  );
  for (const w of p.circuits.fetch!.wires) {
    if (w.to.part === "pc" && w.to.pin === "d")
      w.via = [
        { x: 102, y: 23 },
        { x: 102, y: -8 },
        { x: 10, y: -8 },
        { x: 10, y: 15 },
      ];
    if (w.from.part === "k1")
      w.via = [
        { x: 72, y: 2 },
        { x: 72, y: w.to.part === "k3" ? 22 : 28 },
      ];
    if (w.from.part === "pc" && w.to.part !== "program")
      w.via = [
        { x: 25, y: 15 },
        { x: 25, y: w.to.part === "k1" ? 1 : 55 },
      ];
  }
  place(
    "execute",
    {
      A: [0, -12],
      B: [0, -6],
      WORD: [0, 20],
      CLK: [0, 43],
      fields: [15, 9],
      branch: [52, -21],
      arithmetic: [52, 5],
      TAKE: [83, -10],
      Y: [83, 16],
      DATA: [83, 2],
      LOAD: [83, 34],
      STORE: [83, 38],
      TICK: [83, 43],
    },
    [],
  );
  // Keep the tap points shared and the parallel control lines on separate tracks.
  for (const wire of p.circuits.execute!.wires) {
    const lane = (x: number, a: number, b: number) => [
      { x, y: a },
      { x, y: b },
    ];
    if (wire.to.part === "arithmetic" && wire.to.pin === "A") wire.via = lane(40, -11, 13);
    if (wire.to.part === "arithmetic" && wire.to.pin === "B") wire.via = lane(44, -5, 15);
    if (wire.to.part === "branch" && wire.to.pin === "B") wire.via = lane(44, -5, -9);
    if (wire.to.part === "DATA") wire.via = lane(44, -5, 3);
    if (wire.to.part === "branch" && wire.to.pin === "OP") wire.via = lane(48, 17, -7);
    if (wire.to.part === "LOAD") wire.via = lane(44, 23, 35);
    if (wire.to.part === "STORE") wire.via = lane(40, 25, 39);
  }
  place("branch", { A: [0, 1], B: [0, 10], OP: [0, 25], TAKE: [78, 14] }, [
    [15, 3],
    [16, 19],
    [28, 16],
    [47, 6],
    [16, 33],
    [28, 30],
    [36, 12],
    [47, 26],
    [62, 13],
  ]);
  place(
    "fields",
    {
      WORD: [0, 0],
      extend: [23, -28],
      OP: [68, 26],
      FN: [68, 0],
      IMM: [68, -17],
      LOAD: [68, 36],
      STORE: [68, 46],
    },
    [
      [17, 0],
      [32, 26],
      [32, 0],
      [41, 37],
      [53, 35],
      [41, 47],
      [53, 45],
    ],
  );
  const labels: Record<string, Record<string, string>> = {
    branch: { k0: "Equal", k2: "beq", k5: "bne", k3: "If equal", k7: "If different" },
    fields: { k4: "lw", k6: "sw" },
    fetch: { pc: "PC", program: "Program", k1: "PC + 1", k2: "Target", k3: "Next PC" },
    data: { ram: "Data", k0: "Write back" },
    arithmetic: {
      k0: "Add",
      k3: "Subtract",
      k4: "AND",
      k5: "OR",
      k6: "XOR",
      k10: "Function",
      k11: "Immediate",
      k13: "R-type",
      k14: "Result",
    },
  };
  for (const [id, names] of Object.entries(labels))
    for (const part of p.circuits[id]!.parts) if (names[part.id]) part.label = names[part.id];
  place(
    "arithmetic",
    { A: [0, -1], B: [0, 6], FN: [0, 55], IMM: [0, 67], OP: [0, 77], Y: [108, 32] },
    [
      [36, -1],
      [26, 12],
      [27, 17],
      [36, 10],
      [36, 22],
      [36, 32],
      [36, 42],
      [26, 55],
      [41, 55],
      [48, 46],
      [64, 20],
      [64, 65],
      [64, 79],
      [76, 77],
      [91, 30],
    ],
  );
}

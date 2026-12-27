import { readForwarding, type ForwardLab } from "./forwarding";
import { bindIO, checkOutputs, driveRow } from "../grading/signals";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { wire } from "./hardware";
import type { PathProject } from "./path";

export const correctChain = ["cin", "s0", "s1", "s2", "s3", "s4", "s5", "s6"] as const;
export const sourcesFor = (i: number) => ["", ...correctChain.slice(0, i + 1)];
export function isChain(input: unknown): input is string[] {
  return (
    Array.isArray(input) &&
    input.length === 8 &&
    input.every((source, i) => sourcesFor(i).includes(source))
  );
}

export type ProcessorLab = {
  chain: string[];
  forwarding?: ForwardLab;
  source: string;
  prediction?: "4" | "16" | "same";
  predictionLocked?: boolean;
  explanation: string;
};

export function readProcessorLab(value: unknown): ProcessorLab {
  const lab = value as Partial<ProcessorLab> | null;
  if (
    !lab ||
    !isChain(lab.chain) ||
    typeof lab.source !== "string" ||
    lab.source.length > 4000 ||
    typeof lab.explanation !== "string" ||
    lab.explanation.length > 1500 ||
    ![undefined, "4", "16", "same"].includes(lab.prediction)
  )
    throw Error("processor lab");
  return {
    chain: lab.chain,
    forwarding: lab.forwarding === undefined ? undefined : readForwarding(lab.forwarding),
    source: lab.source,
    prediction: lab.prediction,
    predictionLocked: lab.prediction && lab.predictionLocked === true ? true : undefined,
    explanation: lab.explanation,
  };
}

/** Expose the actual student's low carry input, retaining all their other wires. */
function makeSlice(word: Circuit): Circuit {
  return {
    ...word,
    id: "slice",
    name: "ADD4 + Cin",
    parts: word.parts.map((q) =>
      q.id === "zero" ? { ...q, id: "cin", label: "Cin", kind: "switch", props: { bits: 1 } } : q,
    ),
    wires: word.wires.map((w) =>
      w.from.part === "zero" ? { ...w, from: { ...w.from, part: "cin" } } : w,
    ),
  };
}

export function buildWide(p: PathProject, chain: readonly string[]): Project {
  if (!isChain(chain)) throw Error("invalid carry connection");
  const c: Circuit = { id: "wide", name: "ADD32", isChip: true, parts: [], notes: [], wires: [] };
  const add = (
    id: string,
    kind: string,
    label: string,
    x: number,
    y: number,
    props: Part["props"],
  ) => c.parts.push({ id, kind, label, props, x, y, rot: 0 });
  const connect = (a: string, b: string) => c.wires.push(wire(a, b));
  for (const [key, y] of [
    ["a", 20],
    ["b", 95],
  ] as const) {
    add(key, "number", key.toUpperCase(), 0, y, { bits: 32, format: "hex" });
    add(key + "bus", "split", key.toUpperCase(), 18, y, { bits: 32 });
    connect(key + ".o", key + "bus.i");
  }
  add("cin", "switch", "Cin", 36, -8, { bits: 1 });
  add("pack", "merge", "Sum", 99, 60, { bits: 32 });
  for (let i = 0; i < 8; i++) {
    const id = "s" + i,
      y = i * 20,
      low = i * 4;
    add(id, "chip", "Bits " + (low + 3) + "–" + low, 58, y + 4, { circuit: "slice" });
    for (const [name, dy] of [
      ["a", 0],
      ["b", 9],
    ] as const) {
      add(name + i, "merge", name.toUpperCase() + i, 39, y + dy, { bits: 4 });
      for (let j = 0; j < 4; j++) connect(name + "bus.b" + (low + j), name + i + ".b" + j);
      connect(name + i + ".o", id + "." + name);
    }
    const driver = chain[i]!;
    if (driver) connect(driver + (driver === "cin" ? ".o" : ".carry"), id + ".cin");
    add("out" + i, "split", "S" + i, 79, y + 4, { bits: 4 });
    connect(id + ".sum", "out" + i + ".i");
    for (let j = 0; j < 4; j++) connect("out" + i + ".b" + j, "pack.b" + (low + j));
  }
  add("sum", "probe", "Sum", 115, 72, { bits: 32, format: "hex" });
  add("carry", "probe", "Carry", 115, 145, { bits: 1 });
  add("v", "probe", "Overflow", 115, 157, { bits: 1 });
  connect("pack.o", "sum.i");
  connect("s7.carry", "carry.i");
  connect("s7.v", "v.i");
  const { not, and, half, full, word } = p.circuits;
  if (!not || !and || !half || !full || !word) throw Error("missing chip");
  return {
    id: "adder32",
    name: "ADD32",
    main: c.id,
    updatedAt: p.updatedAt,
    circuits: { not, and, half, full, slice: makeSlice(word), wide: c },
  };
}

export const hex32 = (n: number) => "0x" + (n >>> 0).toString(16).padStart(8, "0");
export function expected32(a: number, b: number, cin: number) {
  const total = (a >>> 0) + (b >>> 0) + cin;
  const signed = (a | 0) + (b | 0) + cin;
  return {
    Sum: total >>> 0,
    Carry: Number(total >= 2 ** 32),
    Overflow: Number(signed < -(2 ** 31) || signed >= 2 ** 31),
  };
}

// Include both polarities at every boundary, carry propagation, and signed edge cases.
// The seeded portion is a reproducible sample. The HDL proof covers all input pairs.
export function adderVectors() {
  const rows = [
    [0, 0, 0],
    [0, 0, 1],
    [0x7fffffff, 1, 0],
    [0xffffffff, 1, 0],
    [0x80000000, 0x80000000, 0],
    [0x7fffffff, 0, 1],
    [0xffffffff, 0xffffffff, 1],
    [0x80000000, 0xffffffff, 0],
  ] as [number, number, number][];
  for (let i = 1; i <= 8; i++) {
    const mask = 2 ** (4 * i) - 1;
    rows.push([mask, 0, 1], [mask, 1, 0], [1, mask, 0], [mask, 0, 0]);
  }
  let seed = 1977;
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
  for (let i = 0; i < 88; i++) rows.push([next(), next(), i % 2]);
  return rows;
}

export function checkWide(p: Project) {
  const engine = new Engine();
  engine.compile(p, p.main);
  const pins = bindIO(
    p.circuits[p.main]!,
    [{ label: "A", bits: 32 }, { label: "B", bits: 32 }, { label: "Cin" }],
    [{ label: "Sum", bits: 32 }, { label: "Carry" }, { label: "Overflow" }],
  );
  if (pins.problems.length) throw Error(pins.problems[0]);
  const rows = adderVectors().map(([A, B, Cin]) => {
    const input = { A, B, Cin };
    driveRow(engine, pins.bound, input);
    const expected = expected32(A, B, Cin);
    return { input, expected, ...checkOutputs(engine, pins.bound, expected) };
  });
  const passed = rows.filter((r) => r.pass).length;
  return {
    passed,
    total: rows.length,
    pass: passed === rows.length,
    first: rows.find((r) => !r.pass),
    rows,
  };
}

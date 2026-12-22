import { buildPipelineCpu } from "../game/pipelineCpu";
import { mipsPaths } from "../game/mipsPaths";
import { valueBases, formatProbe } from "../canvas/valueBases";
import { it, expect } from "vitest";
import { Engine } from "./engine";
import { Timeline } from "./timeline";
import type { Circuit, Part, Project } from "../model/types";
import { parseFields } from "../model/datapath";
import { decodeWord } from "../render/word";
import { expandFields } from "../model/expandFields";
import { grade } from "../grading/grade";
import { specFromLogisimVectors } from "../grading/logisimVectors";
import { arrangeCircuit } from "../model/arrange";
import { chipGeom } from "../model/library";
import { readProject } from "../state/share";

function part(id: string, kind: string, props: Part["props"] = {}): Part {
  return { id, kind, props, label: id, rot: 0, x: 0, y: 0 };
}
function board(parts: Part[], wires: string[]) {
  const c: Circuit = {
    id: "main",
    name: "Main",
    parts,
    notes: [],
    wires: wires.map((w, i) => {
      const [a, x, b, y] = w.split(".");
      return { id: "w" + i, from: { part: a!, pin: x! }, to: { part: b!, pin: y! } };
    }),
  };
  const project: Project = {
    id: "test",
    name: "test",
    updatedAt: 0,
    main: c.id,
    circuits: { main: c },
  };
  const engine = new Engine(new Timeline());
  engine.compile(project, c.id);
  return { engine, c, project };
}
const num = (id: string, bits: number) => part(id, "number", { bits });
const observe = (e: Engine, id: string, pin = "o") => {
  const net = e.netAt(id, pin, "out");
  expect(net).toBeGreaterThanOrEqual(0);
  return decodeWord(
    e.v[net]!,
    e.u[net]!,
    e.netWidth[net]!,
    false,
    e.high[net],
    e.highUnknown[net],
    e.z[net],
  );
};

it("keeps both halves exact when only the high word changes, even through a register", () => {
  const { engine: e } = board(
    [
      num("A", 64),
      num("B", 64),
      part("plus", "add", { bits: 64 }),
      part("r", "reg", { bits: 64 }),
      part("clk", "clock"),
      part("inv", "not", { bits: 64 }),
    ],
    ["A.o.plus.a", "B.o.plus.b", "plus.s.r.d", "clk.o.r.clk", "r.q.inv.i0"],
  );
  e.setWord("A", 0xffffffffn);
  e.setWord("B", 1n);
  e.tick();
  expect(observe(e, "r", "q")).toMatchObject({ hex: "0x0000000100000000" });
  e.setWord("B", 0xffaabb0000000001n);
  e.tick();
  e.tick();
  expect(observe(e, "r", "q")).toMatchObject({ hex: "0xFFAABB0100000000" });
  expect(observe(e, "inv")).toMatchObject({ hex: "0x005544FEFFFFFFFF" });
});
it("handles upper bits in arithmetic, sign extension and rotation", () => {
  const { engine: e } = board(
    [
      num("A", 8),
      num("B", 8),
      num("N", 3),
      ...["multiply", "divide", "shift", "extend"].map((k) =>
        part(k, k, { bits: 8, mode: k === "shift" ? "Rotate right" : "Sign", to: 64 }),
      ),
    ],
    [
      "A.o.multiply.a",
      "B.o.multiply.b",
      "A.o.divide.a",
      "B.o.divide.b",
      "A.o.shift.a",
      "N.o.shift.b",
      "A.o.extend.i",
    ],
  );
  e.setInput("A", 129);
  e.setInput("N", 1);
  expect(observe(e, "divide").known).toBe(false);
  e.setInput("B", 2);
  expect(observe(e, "multiply", "hi")).toMatchObject({ unsigned: "1" });
  expect(observe(e, "divide", "hi")).toMatchObject({ unsigned: "1" });
  expect(observe(e, "shift")).toMatchObject({ unsigned: "192" });
  expect(observe(e, "extend")).toMatchObject({ signed: "-127" });
});
it("reads noncontiguous and overlapping fields and expands them losslessly", () => {
  const f = part("fields", "fields", { bits: 64, fields: "LOW=3:0 HIGH=63:60 SIGN=63" });
  const {
    engine: e,
    c,
    project,
  } = board(
    [num("A", 64), f, part("Q", "probe", { bits: 4 })],
    ["A.o.fields.i", "fields.HIGH.Q.i"],
  );
  e.setWord("A", 0xf000000000000001n);
  expect(observe(e, "fields", "HIGH")).toMatchObject({ unsigned: "15" });
  expect(observe(e, "fields", "SIGN")).toMatchObject({ unsigned: "1" });
  const updated = expandFields(c, f);
  e.compile({ ...project, circuits: { main: updated } }, "main");
  expect(e.value(e.netAt("Q", "i", "in"), 4)).toEqual({ v: 15, u: 0 });
  expect(parseFields("x=4:8", 8)).toBeNull();
  expect(parseFields("A=7 A=1", 8)).toBeNull();
});
it("distinguishes floating, equal drivers and bit-specific contention", () => {
  const { engine: e } = board(
    [
      num("A", 4),
      num("B", 4),
      num("E", 1),
      num("F", 1),
      part("a", "tri", { bits: 4 }),
      part("b", "tri", { bits: 4 }),
      part("shared", "shared", { bits: 4 }),
    ],
    ["A.o.a.i", "E.o.a.en", "B.o.b.i", "F.o.b.en", "a.o.shared.d0", "b.o.shared.d1"],
  );
  expect(observe(e, "shared").binary).toBe("ZZZZ");
  e.setInput("A", 9);
  e.setInput("B", 9);
  e.setInput("E", 1);
  e.setInput("F", 1);
  expect(observe(e, "shared").binary).toBe("1001");
  e.setInput("B", 11);
  expect(observe(e, "shared").binary).toBe("10X1");
  expect(observe(e, "shared", "err").binary).toBe("1");
  e.setInput("F", 0);
  expect(observe(e, "shared").binary).toBe("1001");
});
it("restores memory, inputs, clock and live wires, then discards the abandoned future", () => {
  const { engine: e } = board(
    [num("A", 8), part("ram", "ram", { bits: 8, addr: 4 }), part("clk", "clock")],
    [],
  );
  e.setInput("A", 37);
  e.pokeMemory("ram", 0, 72);
  e.tick();
  const time = e.timeline!,
    i = time.index;
  e.pokeMemory("ram", 0, 0);
  e.tick();
  e.setInput("A", 14);
  expect(time.seek(e, i)).toBe(true);
  expect(e.nodeAt("ram")!.state.mem![0]).toBe(72);
  expect(e.ticks).toBe(1);
  expect(observe(e, "A")).toMatchObject({ unsigned: "37" });
  e.tick();
  expect(time.length).toBe(i + 2);
  e.reset();
  expect(time.length).toBe(1);
});
it("sequences vector sets with fresh state and checks high impedance separately", () => {
  const { project } = board(
    [num("D", 1), num("CLK", 1), part("ff", "dff"), part("Q", "led")],
    ["D.o.ff.d", "CLK.o.ff.clk", "ff.q.Q.i"],
  );
  const spec = specFromLogisimVectors("D CLK Q <set> <seq>\n1 0 <DC> 1 1\n1 1 1 1 2\n0 0 0 2 1");
  expect(grade(project, spec).tests[0]?.passed).toBe(true);
  const direct = board([num("D", 1), part("Q", "led")], ["D.o.Q.i"]);
  expect(
    grade(direct.project, specFromLogisimVectors("D Q\n<float> <float>\n1 1")).tests[0]?.passed,
  ).toBe(true);
});
it("preserves custom ports and symbols through sharing and arranges by flow", () => {
  const { project, c } = board(
    [num("A", 1), part("G", "not"), part("Q", "led")],
    ["A.o.G.i0", "G.o.Q.i"],
  );
  c.design = { symbol: "1".repeat(64), ports: { A: { side: "t", at: 3, group: "Control" } } };
  const read = readProject(JSON.parse(JSON.stringify(project)));
  if (!read.ok) throw Error(read.reason);
  const circuit = read.project.circuits.main!;
  expect(circuit.design).toEqual(c.design);
  expect(chipGeom(circuit).pins[0]).toMatchObject({ id: "A", side: "t", at: 3 });
  const next = arrangeCircuit(c, project);
  expect(next.parts[0]!.x).toBeLessThan(next.parts[1]!.x);
  expect(next.parts[1]!.x).toBeLessThan(next.parts[2]!.x);
  expect(next.wires).toEqual(c.wires);
});

it("stores both halves at a clock edge and restores whole pasted blocks in one step", () => {
  const { engine: e } = board(
    [
      num("a", 3),
      num("d", 64),
      num("we", 1),
      part("clk", "clock"),
      part("bank", "ram", { bits: 64, addr: 3 }),
      part("rom", "rom", { bits: 64, addr: 3, data: "0123456789abcdef ffffffffffffffff" }),
    ],
    ["a.o.bank.a", "d.o.bank.d", "we.o.bank.we", "clk.o.bank.clk", "a.o.rom.a"],
  );
  e.setWord("d", 0x80000000abcdef01n);
  e.setInput("we", 1);
  e.tick();
  expect(observe(e, "bank", "q")).toMatchObject({ hex: "0x80000000ABCDEF01" });
  expect(observe(e, "rom", "q")).toMatchObject({ hex: "0x0123456789ABCDEF" });
  const t = e.timeline!;
  const before = t.index;
  expect(e.pokeWords("bank", 0, [1, 1n << 64n])).toBe(false);
  expect(t.index).toEqual(before);
  expect(e.pokeWords("bank", 0, [0xfedcba9876543210n, 0xffffffffffffffffn])).toBe(true);
  expect(t.index).toEqual(before + 1);
  e.setInput("a", 1);
  expect(observe(e, "bank", "q")).toMatchObject({ signed: "-1" });
  t.seek(e, before);
  expect(observe(e, "bank", "q")).toMatchObject({ hex: "0x80000000ABCDEF01" });
  t.seekEdge(e, 1);
  expect(observe(e, "bank", "q")).toMatchObject({ signed: "-1" });
  e.reset();
  expect(observe(e, "bank", "q")).toMatchObject({ unsigned: "0" });
});

it("checks all 64 bits in vectors, including signed values, unknowns and masks", () => {
  const { project } = board([num("D", 64), part("Q", "probe", { bits: 64 })], ["D.o.Q.i"]);
  const run = (row: string) =>
    grade(project, specFromLogisimVectors("D[64] Q[64]\n" + row)).tests[0]!;
  expect(
    run("0d18446744073709551615 -1\n0x8000000000000001 0x8xxxxxxxxxxxxxx1\n0x2 0d2").passed,
  ).toBe(true);
  expect(run("0x8000000000000001 0x1").passed).toBe(false);
  expect(run("<float> 0x0xxxxxxxxxxxxxxx").passed).toBe(false);
  expect(() => run("0d18446744073709551616 0")).toThrow(/does not fit/);
});

it("reports which input actually fed the executing operand", () => {
  const project = buildPipelineCpu();
  const engine = new Engine();
  engine.compile(project, project.main);
  for (let edge = 0; edge < 107; edge++) engine.tick();
  engine.setViewPath(["alu"]);
  const sheet = project.circuits.alu!;
  const path = mipsPaths(sheet, engine).paths.find((p) => p.id === "B")!;
  expect(path.caption).toContain("Write back");
  const pins = sheet.wires
    .filter((w) => path.wires.has(w.id) && w.to.part === "forwardB")
    .map((w) => w.to.pin);
  expect(pins).toContain("WV");
  expect(pins).not.toContain("RAW");
  expect(pins).not.toContain("MV");
});
it("shows a wide pinned signal as the same number in every base", () => {
  const { engine } = board([num("D", 64)], []);
  engine.setWord("D", 0xffffffffffffffffn);
  const value = engine.value(engine.netAt("D", "o", "out"), 64);
  expect(valueBases(value.v, value.u, 64, value).slice(1)).toEqual([
    "0xFFFFFFFFFFFFFFFF",
    "18446744073709551615",
    "−1",
  ]);
  expect(formatProbe(value.v, value.u, 64, "base64", value)).toBe("//////////8=");
});

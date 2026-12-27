import { expect, it } from "vitest";
import { fullAdder } from "../grading/fixtures";
import { grade, inputRows, specFromBoard } from "./gradeCore";
import { formatVectors, parseVectors, readSpec } from "./vectors";
it("uses a teacher reference to grade real student circuits and rejects missing input pins", () => {
  const reference = fullAdder(), prepared = specFromBoard(reference);
  expect(prepared.ok).toBe(true); if (!prepared.ok) return;
  expect(prepared.spec.tests).toHaveLength(8);
  expect(grade(reference, prepared.spec).score).toBe(8);
  expect(grade(fullAdder({ carryBug: true }), prepared.spec).score).toBeLessThan(8);
  const missing = structuredClone(reference); missing.circuits[missing.main]!.parts.find(p => p.id === "a")!.label = "Renamed";
  expect(grade(missing, prepared.spec)).toMatchObject({ score: 0, error: "pin_mismatch" });
});
it("32-bit assignment samples remain unsigned and reproducible", () => {
  const pins = [{ label: "A", bits: 32 }], rows = inputRows(pins);
  expect(rows).toEqual(inputRows(pins)); expect(rows.length).toBeGreaterThan(50);
  for (const row of rows) expect(row[0]).toBeGreaterThanOrEqual(0);
  expect(rows.some(row => row[0]! > 0x7fffffff)).toBe(true);
});
it("protects locked part settings while allowing students to move them", () => {
  const reference = fullAdder(), prepared = specFromBoard(reference); if (!prepared.ok) throw new Error("fixture");
  const moved = structuredClone(reference); moved.circuits[moved.main]!.parts[0]!.x += 8;
  expect(grade(moved, prepared.spec, { starter: reference, locked: ["a"] }).score).toBe(8);
  moved.circuits[moved.main]!.parts[0]!.props = { bits: 2 };
  expect(grade(moved, prepared.spec, { starter: reference, locked: ["a"] })).toMatchObject({ score: 0, lockedBroken: ["A"] });
});

function identityBoard() {
  const project = fullAdder();
  const main = project.circuits[project.main]!;
  main.parts = main.parts.filter(p => p.id === "a" || p.id === "s");
  main.wires = [connection("a", "o", "s", "i")];
  return project;
}

function busBoard(bits: number) {
  const project = identityBoard();
  const main = project.circuits[project.main]!;
  main.parts = main.parts.map(part => ({
    ...part,
    kind: part.kind === "switch" ? "number" : "probe",
    props: { bits },
  }));
  return project;
}

it.each([31, 32])("grades and round-trips unsigned %i-bit classroom vectors", bits => {
  const board = busBoard(bits);
  const prepared = specFromBoard(board);
  if (!prepared.ok) throw new Error(prepared.reason);
  const { spec } = prepared;
  const allOnes = 2 ** bits - 1;
  expect(spec.tests).toContainEqual({ set: { A: allOnes }, expect: { S: allOnes } });
  expect(readSpec(spec)).toEqual(spec);
  expect(parseVectors(formatVectors(spec))).toEqual({ ok: true, spec });
  expect(grade(board, spec).score).toBe(spec.tests.length);
});

it.each([33, 64])("refuses %i-bit pins instead of grading just their low word", bits => {
  const prepared = specFromBoard(busBoard(32));
  if (!prepared.ok) throw new Error(prepared.reason);
  const wide = busBoard(bits);
  expect(specFromBoard(wide)).toEqual({ ok: false, reason: "unsupportedWidth" });
  expect(grade(wide, prepared.spec)).toMatchObject({ score: 0, error: "pin_mismatch" });
  expect(parseVectors("A | S\n0 | 0", {
    inputs: [{ label: "A", bits }],
    outputs: [{ label: "S", bits }],
  }).ok).toBe(false);
});

function connection(source: string, output: string, target: string, input: string) {
  return { id: `${target}-${input}`, from: { part: source, pin: output }, to: { part: target, pin: input } };
}

function wrapInChip(inner: ReturnType<typeof identityBoard>) {
  const project = identityBoard();
  project.circuits.inner = { ...inner.circuits[inner.main]!, id: "inner" };
  const main = project.circuits[project.main]!;
  main.parts.push({ id: "chip", kind: "chip", props: { circuit: "inner" }, x: 10, y: 0, rot: 0 });
  main.wires = [connection("a", "o", "chip", "a"), connection("chip", "s", "s", "i")];
  return project;
}

it("rejects a rising-edge capture that mimics A in the generated 0,1 order, including inside chips", () => {
  const prepared = specFromBoard(identityBoard());
  if (!prepared.ok) throw new Error("fixture");
  expect(grade(wrapInChip(identityBoard()), prepared.spec).score).toBe(2);
  const board = identityBoard();
  const main = board.circuits[board.main]!;
  main.parts.push(
    { id: "one", kind: "const", props: { bits: 1, value: 1 }, x: 0, y: 6, rot: 0 },
    { id: "f", kind: "dff", props: {}, x: 10, y: 0, rot: 0 },
  );
  main.wires = [connection("one", "o", "f", "d"), connection("a", "o", "f", "clk"), connection("f", "q", "s", "i")];
  for (const candidate of [board, wrapInChip(board)]) {
    expect(grade(candidate, prepared.spec)).toMatchObject({ score: 0, maxScore: 2, error: "clocked" });
    expect(specFromBoard(candidate)).toEqual({ ok: false, reason: "clocked" });
  }
});

it("rejects even settled feedback in references and submissions across a chip boundary", () => {
  const prepared = specFromBoard(identityBoard());
  if (!prepared.ok) throw new Error("fixture");
  // Q = A AND Q settles to 0 at A=0 and remembers it at A=1.
  const inner = identityBoard();
  const circuit = inner.circuits[inner.main]!;
  circuit.parts.push(
    { id: "b", kind: "switch", label: "B", props: {}, x: 0, y: 6, rot: 0 },
    { id: "g", kind: "and", props: {}, x: 10, y: 0, rot: 0 },
  );
  circuit.wires = [connection("a", "o", "g", "i0"), connection("b", "o", "g", "i1"), connection("g", "o", "s", "i")];
  const board = wrapInChip(inner);
  board.circuits[board.main]!.wires.push(connection("chip", "s", "chip", "b"));
  expect(grade(board, prepared.spec)).toMatchObject({ score: 0, maxScore: 2, error: "feedback" });
  expect(specFromBoard(board)).toEqual({ ok: false, reason: "feedback" });
});

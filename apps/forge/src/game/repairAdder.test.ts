import { expect, it } from "vitest";
import { repairProject, repairRows } from "./repairAdder";

it("starts with one wrong answer and passes all cases after the repair", () => {
  const wrong = repairRows(repairProject("or", "en"));
  expect(wrong.map(({ a, b }) => [a, b])).toEqual([
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ]);
  expect(wrong.filter((row) => !row.pass)).toEqual([
    { a: 1, b: 1, sum: 1, carry: 1, expected: 2, actual: 3, pass: false },
  ]);
  const fixed = repairRows(repairProject("xor", "en"));
  expect(fixed.every((row) => row.pass)).toBe(true);
  expect(fixed.map((row) => row.actual)).toEqual([0, 1, 1, 2]);
});

it.each([
  ["and", [0, 0, 0, 3]],
  ["nand", [1, 1, 1, 2]],
  ["nor", [1, 0, 0, 2]],
  ["xnor", [1, 0, 0, 3]],
] as const)("checks the whole table for %s", (gate, expected) => {
  expect(repairRows(repairProject(gate, "hi")).map((row) => row.actual)).toEqual(expected);
});

it("preserves stable roles across independent, localized projects", () => {
  const first = repairProject("or", "en");
  const next = repairProject("xor", "pt");
  const before = first.circuits[first.main]!;
  const after = next.circuits[next.main]!;
  expect(first.id).not.toBe(next.id);
  expect(after.parts.map((part) => part.id)).toEqual(before.parts.map((part) => part.id));
  expect(after.wires).toEqual(before.wires);
  expect(after.parts.find((part) => part.id === "repair-sum")?.label).toBe("Soma");
  expect(before.parts.find((part) => part.id === "repair-sum-gate")?.kind).toBe("or");
  expect(after.parts.find((part) => part.id === "repair-sum-gate")?.kind).toBe("xor");
});

it("evaluates the wires rather than awarding a pass for the gate name", () => {
  const project = repairProject("xor", "fr");
  const main = project.circuits[project.main]!;
  main.parts.find((p) => p.id === "repair-a")!.y = 40;
  main.parts.find((p) => p.id === "repair-sum")!.y = 50;
  main.wires.find((w) => w.to.part === "repair-sum")!.from.part = "repair-carry-gate";
  const snapshot = structuredClone(project);
  expect(repairRows(project).map(({ a, b, actual }) => [a, b, actual])).toEqual([
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 0],
    [1, 1, 3],
  ]);
  expect(project).toEqual(snapshot);
});

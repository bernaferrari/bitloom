import { expect, it } from "vitest";
import { wireDirections } from "./wireDirections";

const wireById = new Map([
  [
    "return",
    {
      pts: [
        { x: 35, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: -8 },
      ],
    },
  ],
  [
    "branch",
    {
      pts: [
        { x: 35, y: 0 },
        { x: 0, y: 0 },
      ],
    },
  ],
  [
    "short",
    {
      pts: [
        { x: 0, y: 0 },
        { x: 0, y: 3 },
      ],
    },
  ],
]);
const scene = { wireById, hops: [], junctions: [] };

it("keeps uninspected wires and short stubs quiet", () => {
  expect(wireDirections(scene, 1, [])).toEqual([]);
  expect(wireDirections(scene, 1, ["short"])).toEqual([]);
  expect(wireDirections(scene, 2, ["short"])[0]?.angle).toBe(90);
});

it("repeats along the inspected path in driver order and gives a trace a single hint", () => {
  const marks = wireDirections(scene, 1, ["return"], ["return"]);
  expect(marks.map((m) => m.angle)).toEqual([180, 180, -90]);
  expect(marks[0]!.x).toBeGreaterThan(marks[1]!.x);
  expect(wireDirections(scene, 1, [], ["return", "branch"])).toHaveLength(1);
});

it("slides clear of junctions and crossing gaps, including at reduced zoom", () => {
  const view = { ...scene, hops: [{ x: 8.4, y: 0 }], junctions: [{ x: 5.6, y: 0 }] };
  const marks = wireDirections(view, 0.5, [], ["return"]);
  expect(marks).toHaveLength(1);
  for (const p of [...view.hops, ...view.junctions])
    expect(Math.abs(marks[0]!.x - p.x) * 5).toBeGreaterThanOrEqual(10);
});

it("keeps direction marks outside the entrance of an inspected tunnel", () => {
  const view = { ...scene, hops: [{ x: 0, y: -2.7 }] };
  const vertical = wireDirections(view, 1, ["return"]).find((m) => m.angle === -90)!;
  expect(Math.abs(vertical.y + 2.7) * 10).toBeGreaterThanOrEqual(19);
});

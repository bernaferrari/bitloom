import { expect, it } from "vitest";
import { rowEdges, snapToEdge, timelineSamples } from "./timelineModel";

it("snaps to actual known and unknown transitions without inventing edges", () => {
  const samples = [{ v: [0], u: [0] }, { v: [0], u: [0] }, { v: [1], u: [0] }, { v: [1], u: [0] }, { v: [1], u: [1] }];
  expect(rowEdges(samples, 0)).toEqual([2, 4]);
  expect(snapToEdge(samples, 0, 3)).toBe(2);
  expect(snapToEdge(samples, 0, 0, 1)).toBe(0);
});
it("keeps sample positions stable as history rolls and exposes current values before any clock tick", () => {
  const sample = { v: [5], u: [0] };
  expect(timelineSamples({ history: [sample], recorded: 12, traces: [], value: () => ({ v: 0, u: 0 }) }).first).toBe(11);
  expect(timelineSamples({ history: [], recorded: 0, traces: [{ net: 0, width: 8 }] as any, value: () => ({ v: 5, u: 0 }) })).toEqual({ first: 0, samples: [sample] });
});

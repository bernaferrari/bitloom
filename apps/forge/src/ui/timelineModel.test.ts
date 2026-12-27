import { expect, it } from "vitest";
import { Engine } from "../sim/engine";
import { busLabel, rowEdges, snapToEdge, timelineSamples } from "./timelineModel";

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

it("captures and snaps to upper-word changes on live and recorded 64-bit buses", () => {
  const engine = new Engine();
  const source = { id: "data", kind: "number", x: 0, y: 0, rot: 0 as const, props: { bits: 64 } };
  const probe = { ...source, id: "out", kind: "probe" };
  engine.compile({
    id: "words", name: "Words", main: "m", updatedAt: 0,
    circuits: { m: { id: "m", name: "m", parts: [source, probe], wires: [], notes: [] } },
  }, "m");
  engine.driveInputs(new Map([["data", 1n << 40n]]));
  const live = timelineSamples(engine).samples[0]!;
  expect(busLabel(live, 0, 64)).toBe("0x0000010000000000");
  expect(engine.traces[1]!.width).toBe(64);
  expect(busLabel(live, 1, 64)).toBe("X");
  engine.setWord("data", 0n);
  engine.setWord("data", 1n << 40n);
  engine.setWord("data", 1n << 40n);
  engine.setWord("data", 0xFEDCBA9876543210n);
  const { samples } = timelineSamples(engine);
  expect(rowEdges(samples, 0)).toEqual([1, 3]);
  expect(rowEdges(samples, 1)).toEqual([]);
  expect(snapToEdge(samples, 0, 0)).toBe(1);
  expect(busLabel(samples[1]!, 0, 64)).toBe("0x0000010000000000");
  expect(busLabel(samples[3]!, 0, 64)).toBe("0xFEDCBA9876543210");
});

it("treats upper unknown bits as transitions even when the low word is known", () => {
  const known = { v: [0], u: [0], high: [0], highU: [0] };
  const partial = { ...known, highU: [1] };
  expect(rowEdges([known, partial, known], 0)).toEqual([1, 2]);
  expect(busLabel(partial, 0, 33)).toBe("?");
  expect(busLabel({ ...partial, u: [0xffffffff] }, 0, 33)).toBe("X");
});

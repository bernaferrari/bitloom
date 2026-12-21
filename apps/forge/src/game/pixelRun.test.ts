import { expect, it, vi } from "vitest";
import { columns, moveRun, startRun, tracks, isPlayable } from "./pixelRun";

it("slides across pickups, never wraps, and restores charge on undo", () => {
  const start = startRun();
  const edge = moveRun(start, "right");
  expect(edge.position).toBe(columns - 1);
  expect(edge.bolts).toHaveLength(1);
  expect(moveRun(edge, "right")).toBe(edge);
  expect(moveRun(edge, "b")).toEqual(start);
  expect(moveRun(start, "left")).toBe(start);
});

it("routes A through the supplied inverter, opening only the matching gate", () => {
  const start = startRun(3);
  expect(moveRun(start, "right").position).toBe(3);
  expect(moveRun(start, "a", (bit) => bit)).toBe(start);
  const invert = vi.fn(() => 0 as const);
  const flipped = moveRun(start, "a", invert);
  expect(invert).toHaveBeenCalledWith(1);
  expect(moveRun(flipped, "right").position).toBe(8);
  expect(moveRun(flipped, "b")).toEqual(start);
});

it.each(tracks.map((map, index) => ({ map, index })))(
  "board $index has a complete playable solution",
  ({ map, index }) => {
    expect(map.length).toBe(columns * 5);
    expect(map.split("@")).toHaveLength(2);
    const start = startRun(index);
    expect(start.bolts.length).toBeGreaterThan(0);
    const queue = [start],
      seen = new Set<string>();
    for (const run of queue) {
      if (!run.bolts.length) {
        expect(moveRun(run, "a")).toEqual(startRun((index + 1) % tracks.length));
        expect(moveRun(run, "b")).toEqual(start);
        return;
      }
      const id = [run.bit, run.position, ...run.bolts].join(",");
      if (seen.has(id)) continue;
      seen.add(id);
      for (const key of ["left", "right", "up", "down", "a"]) queue.push(moveRun(run, key));
    }
    throw Error("Unreachable charges");
  },
);

it("validates custom game boards and rejects unreachable or invalid charges", () => {
  const map = ["@...0.*..", "#########", ".........", ".........", "........."];
  expect(isPlayable(map)).toBe(true);
  expect(isPlayable(["@...#.*..", ...map.slice(1)])).toBe(false);
  expect(isPlayable(["..*......", ...map.slice(1)])).toBe(false);
  expect(isPlayable(["@********", "....*....", ...map.slice(2)])).toBe(false);
  expect(isPlayable(["@.X*.....", ...map.slice(1)])).toBe(false);
  expect(isPlayable(map.slice(1))).toBe(false);
  const maps = [map.join("")],
    start = startRun(0, maps);
  const crossed = moveRun(moveRun(start, "a", undefined, maps), "right", undefined, maps);
  expect(crossed.bolts).toEqual([]);
  expect(moveRun(crossed, "a", undefined, maps)).toEqual(start);
});

it("undo remains a way home after a long run", () => {
  const start = startRun(0);
  let state = start;
  for (let i = 0; i < 75; i++) state = moveRun(state, "a");
  expect(state.previous.length).toBe(64);
  for (let i = 0; i < 65; i++) state = moveRun(state, "b");
  expect(state).toEqual(start);
});

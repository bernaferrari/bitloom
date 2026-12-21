import { expect, it } from "vitest";
import { isPlayable, moveRun, shortestRoute, startRun } from "./pixelRun";

const minimum = [2, 5, 6, 5, 8, 10, 13, 16];

it.each(minimum.map((moves, board) => ({ board, moves })))(
  "clears board $board in the minimum $moves presses without undo",
  ({ board, moves }) => {
    let run = startRun(board);
    const route = shortestRoute(run)!;
    expect(route).toHaveLength(moves);
    for (const key of route) {
      expect(key).not.toBe("b");
      const next = moveRun(run, key);
      expect(next.moves).toBe(run.moves + 1);
      run = next;
    }
    expect(run.bolts).toEqual([]);
    expect(shortestRoute(run)).toEqual([]);
  },
);

it("adapts to a custom gate and the bit already set by the player", () => {
  const maps = ["@0**....." + "#".repeat(36)];
  const start = startRun(0, maps);
  expect(shortestRoute(start, maps)).toEqual(["a", "right"]);
  const flipped = moveRun(start, "a", undefined, maps);
  expect(shortestRoute(flipped, maps)).toEqual(["right"]);
  expect(flipped.previous).toHaveLength(1);
  expect(moveRun(flipped, "b", undefined, maps)).toEqual(start);
});

it("distinguishes a trapped position from an unplayable board and leaves undo intact", () => {
  const rows = [".........", ".........", "....@.*..", ".........", "........."];
  const maps = [rows.join("")];
  expect(isPlayable(rows)).toBe(true);
  const start = startRun(0, maps);
  const trapped = moveRun(start, "down", undefined, maps);
  expect(shortestRoute(trapped, maps)).toBeUndefined();
  const restored = moveRun(trapped, "b", undefined, maps);
  expect(shortestRoute(restored, maps)).toEqual(["right"]);
});

it("does not try to collect a charge twice after reversing direction", () => {
  const maps = ["*...@..*." + "#".repeat(36)];
  const run = moveRun(startRun(0, maps), "left", undefined, maps);
  expect(shortestRoute(run, maps)).toEqual(["right"]);
});

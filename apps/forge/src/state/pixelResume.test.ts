// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { moveRun, openingBoard, routeTargets, startRun } from "../game/pixelRun";
import { readRun, writeRun } from "./pixelScores";
afterEach(() => localStorage.clear());

it("returns to an unfinished route with a working undo stack", () => {
  const start = startRun(3);
  const current = moveRun(moveRun(start, "a"), "right");
  writeRun(current, true);
  expect(readRun(true)).toEqual(current);
  expect(moveRun(readRun(true)!, "b")).toEqual(moveRun(start, "a"));
  expect(readRun(false)).toBeUndefined();
  writeRun(start, true);
  expect(readRun(true)).toBeUndefined();
});
it("discards blocked, completed and malformed route imports", () => {
  for (const path of ["0", "12", "123", "1".repeat(64), "9", null]) {
    localStorage.setItem(
      "logigood:pixel-run:resume:1",
      JSON.stringify({ board: 0, installed: false, path }),
    );
    expect(readRun(false)).toBeUndefined();
  }
});
it("finishes the campaign before suggesting the smallest remaining improvement", () => {
  const scores = routeTargets().map((v, i) => v + (i === 3 ? 2 : i === 7 ? 1 : 0));
  expect(openingBoard(scores, true)).toBe(7);
  scores[2] = 0;
  expect(openingBoard(scores, true)).toBe(2);
  expect(openingBoard(routeTargets(), true)).toBe(0);
});

import { expect, it } from "vitest";
import { dailyBoard, utcDay, recentBoards } from "./dailyRun";
import { unpackCartridge } from "./cartridge";
import { moveRun, shortestRoute, startRun } from "./pixelRun";
it("uses the same seven dates across the UTC new year, independent of local timezone", () => {
  const day = utcDay(Date.parse("2027-01-01T00:00:00Z"));
  expect(day).toBe(utcDay(Date.parse("2026-12-31T21:00:00-03:00")));
  expect(recentBoards(day).slice(1)).toEqual(recentBoards(day - 1).slice(0, 6));
});
it("produces a year of distinct, shareable, optimal routes that use the inverter", () => {
  const seen = new Set<string>();
  const first = utcDay(Date.parse("2026-12-01T00:00Z"));
  const original = dailyBoard(first);
  for (let day = first; day < first + 366; day++) {
    const { cells, code, par } = dailyBoard(day);
    expect(seen.has(code)).toBe(false);
    seen.add(code);
    expect(unpackCartridge(code)?.join("")).toBe(cells);
    const initial = startRun(0, [cells]);
    const route = shortestRoute(initial, [cells])!;
    expect(route).toContain("a");
    expect(route).toHaveLength(par);
    expect(par).toBeGreaterThanOrEqual(6);
    expect(par).toBeLessThanOrEqual(14);
    const won = route.reduce((s, key) => moveRun(s, key, undefined, [cells]), initial);
    expect(won.bolts).toEqual([]);
  }
  expect(dailyBoard(first)).toEqual(original);
});

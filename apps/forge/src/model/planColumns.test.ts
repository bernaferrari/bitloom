import { describe, expect, it } from "vitest";
import { chooseRouteColumn } from "./planColumns";

/** Independent exhaustive oracle for the route planner's original cost and tie order. */
function exhaustive(lo: number, hi: number, target: number, overlaps: (column: number) => number) {
  const ideal = Math.min(Math.max(target, lo), hi);
  let best = Infinity;
  let pick = ideal;
  for (let column = lo; column <= hi; column++) {
    const cost = overlaps(column) * 1000 + Math.abs(column - ideal);
    if (cost < best) {
      best = cost;
      pick = column;
    }
  }
  return pick;
}

describe("route column search", () => {
  it("matches exhaustive planning over seeded integer and fractional occupancy patterns", () => {
    let seed = 0x51a7e;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
    for (let sample = 0; sample < 400; sample++) {
      const fraction = sample % 3 === 0 ? 0.1 : sample % 3 === 1 ? 0.5 : 0;
      const lo = (next() % 101) - 50 + fraction;
      const hi = lo + (next() % 80);
      const target = lo - 5 + (next() % Math.ceil(hi - lo + 11));
      const occupied = new Map<number, number>();
      for (let column = lo; column <= hi; column++) occupied.set(column, next() % 5);
      const overlaps = (column: number) => occupied.get(column) ?? 0;
      expect(chooseRouteColumn(lo, hi, target, overlaps), `occupancy sample ${sample}`).toBe(
        exhaustive(lo, hi, target, overlaps),
      );
    }
  });

  it("skips proximity checks only when the base score cannot win", () => {
    const checked: number[] = [];
    const overlaps = (x: number) => x === 1 ? 1 : 0;
    const proximity = (x: number) => x === 2 ? 0.003 : 0;
    const pick = chooseRouteColumn(0, 4, 2, overlaps, (x) => {
      checked.push(x);
      return proximity(x);
    });
    expect(pick).toBe(exhaustive(0, 4, 2, (x) => overlaps(x) + proximity(x)));
    expect(checked).toEqual([2, 3]);
    // A left candidate with a base score tied with the incumbent must still be checked.
    expect(chooseRouteColumn(0, 2, 1, () => 0, (x) => x === 1 ? 0.001 : 0)).toBe(0);
  });

  it("keeps the leftmost equally good column and the original finite overlap trade-off", () => {
    expect(chooseRouteColumn(1, 5, 3, (column) => column === 3 ? 1 : 0)).toBe(2);
    // A distant conflict-free column can tie the ideal's overlap penalty.
    expect(chooseRouteColumn(0, 2000, 1000, (column) => column === 0 ? 0 : 1)).toBe(0);
    const overlaps = (column: number) => column === 2200 ? 0 : 2;
    expect(chooseRouteColumn(0, 2400, 0, overlaps)).toBe(exhaustive(0, 2400, 0, overlaps));
    expect(chooseRouteColumn(5, 2, 3, () => 0)).toBe(2);
  });

  it("does not inspect distant columns after finding a conflict-free ideal", () => {
    let inspected = 0;
    expect(chooseRouteColumn(-10_000, 10_000, 0, () => { inspected++; return 0; })).toBe(0);
    expect(inspected).toBe(1);
  });
});

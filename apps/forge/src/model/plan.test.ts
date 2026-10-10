import { describe, expect, it } from "vitest";
import { planRoutes, type RouteReq } from "./plan";
import type { Vec } from "./types";

const R = { x: 1, y: 0 };
const L = { x: -1, y: 0 };
const req = (id: string, src: string, a: Vec, b: Vec): RouteReq => ({ id, src, a, da: R, b, db: L });

/** Horizontal runs of each wire, keyed by row. */
function runs(routes: Map<string, Vec[]>) {
  const out: { id: string; y: number; x0: number; x1: number }[] = [];
  for (const [id, pts] of routes)
    for (let i = 1; i < pts.length; i++)
      if (pts[i - 1]!.y === pts[i]!.y) out.push({ id, y: pts[i]!.y, x0: Math.min(pts[i - 1]!.x, pts[i]!.x), x1: Math.max(pts[i - 1]!.x, pts[i]!.x) });
  return out;
}

// The half adder: A and B each feed an XOR and an AND; B's row is also the AND's top input row.
const halfAdder = [
  req("a-xor", "A", { x: 0, y: 0 }, { x: 10, y: 0 }),
  req("a-and", "A", { x: 0, y: 0 }, { x: 10, y: 8 }),
  req("b-xor", "B", { x: 0, y: 8 }, { x: 10, y: 3 }),
  req("b-and", "B", { x: 0, y: 8 }, { x: 10, y: 11 }),
];

describe("route planning", () => {
  it("fans a signal out from one shared trunk, with a junction dot", () => {
    const p = planRoutes(halfAdder);
    const xa = p.routes.get("a-and")!.find((v) => v.y === 8 && v.x > 0 && v.x < 10)!.x;
    expect(p.routes.get("a-xor")!).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ]);
    expect(p.junctions.some((j) => j.x === xa && j.y === 0)).toBe(true);
  });

  it("never lets two different signals run along the same row or column", () => {
    const p = planRoutes(halfAdder);
    const h = runs(p.routes);
    for (const s of h)
      for (const t of h) {
        if (s.id[0] === t.id[0] || s.y !== t.y) continue;
        expect(s.x1 <= t.x0 || t.x1 <= s.x0, `${s.id} overlaps ${t.id} on row ${s.y}`).toBe(true);
      }
  });

  it("marks crossings between different signals with a hop", () => {
    const p = planRoutes(halfAdder);
    expect(p.hops.length).toBeGreaterThanOrEqual(1);
    for (const hop of p.hops) expect(hop.over[0]).not.toBe(hop.under[0]);
  });

  it("keeps manual waypoints", () => {
    const p = planRoutes([{ ...req("w", "A", { x: 0, y: 0 }, { x: 10, y: 6 }), via: [{ x: 3, y: 0 }, { x: 3, y: 6 }] }]);
    expect(p.routes.get("w")!.some((v) => v.x === 3)).toBe(true);
  });
});

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findHops, planRoutes, planTuning, type RouteReq } from "./plan";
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
  it("moves a bend past a short straight wire without changing the straight route", () => {
    const a = req("fixed", "A", { x: 4, y: 5 }, { x: 7, y: 5 });
    const b = req("turn", "B", { x: 0, y: 0 }, { x: 12, y: 10 });
    for (const order of [[a, b], [b, a]]) {
      const p = planRoutes(order);
      expect(p.hops).toEqual([]);
      expect(p.routes.get(a.id)).toEqual([a.a, a.b]);
      const lane = p.routes.get(b.id)![1]!.x;
      expect(lane < 4 || lane > 7).toBe(true);
    }
  });

  it("leaves breathing room between parallel turns and keeps manual tracks fixed", () => {
    const via = [{ x: 6, y: 2 }, { x: 6, y: 10 }];
    const a = { ...req("manual", "A", { x: 0, y: 2 }, { x: 12, y: 10 }), via };
    const b = req("auto", "B", { x: 0, y: 0 }, { x: 12, y: 8 });
    const p = planRoutes([a, b]);
    expect(p.routes.get(a.id)).toEqual([a.a, ...via, a.b]);
    expect(p.routes.get(b.id)![1]!.x).toBeGreaterThanOrEqual(8);
    expect(p.hops).toEqual([]);
  });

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

  it("separates adjacent select pins that would otherwise share a turn", () => {
    const db = { x: 0, y: 1 };
    const a = { ...req("a", "A", { x: 0, y: 2 }, { x: 11, y: 8 }), db };
    const b = { ...req("b", "B", { x: 0, y: 4 }, { x: 13, y: 8 }), db };
    const plan = planRoutes([a, b]);
    const horizontal = runs(plan.routes);
    for (const first of horizontal) for (const second of horizontal) {
      if (first.id !== second.id && first.y === second.y)
        expect(first.x1 <= second.x0 || second.x1 <= first.x0).toBe(true);
    }
  });

  it("keeps manual waypoints", () => {
    const p = planRoutes([{ ...req("w", "A", { x: 0, y: 0 }, { x: 10, y: 6 }), via: [{ x: 3, y: 0 }, { x: 3, y: 6 }] }]);
    expect(p.routes.get("w")!.some((v) => v.x === 3)).toBe(true);
  });

  it("jumps every coincident branch of a signal over an independent crossing", () => {
    const p = planRoutes([
      req("near", "A", { x: 0, y: 3 }, { x: 10, y: 3 }),
      req("far", "A", { x: 0, y: 3 }, { x: 12, y: 3 }),
      { ...req("vertical", "B", { x: 5, y: 0 }, { x: 5, y: 8 }), da: { x: 0, y: 1 }, db: { x: 0, y: -1 } },
    ]);
    expect(p.hops).toEqual([
      { x: 5, y: 3, over: "near", under: "vertical" },
      { x: 5, y: 3, over: "far", under: "vertical" },
    ]);
  });
});

describe("crossing detection", () => {
  const crossing = (x: number, horizontalEnd = 10) => {
    const reqs = [req("horizontal", "A", { x: 0, y: 3.25 }, { x: horizontalEnd, y: 3.25 }), req("vertical", "B", { x, y: 0 }, { x, y: 8 })];
    return { reqs, routes: new Map(reqs.map((r) => [r.id, [r.a, r.b]])) };
  };

  it("keeps the exact position of a fractional manual crossing", () => {
    const { reqs, routes } = crossing(5.25);
    expect(findHops(reqs, routes)).toEqual([{ x: 5.25, y: 3.25, over: "horizontal", under: "vertical" }]);
  });

  it("does not invent crossings by rounding a column inside the horizontal run", () => {
    const { reqs, routes } = crossing(10.25, 10.1);
    expect(findHops(reqs, routes)).toEqual([]);
  });

  it("detects an interior crossing close to a corner without treating the corner as a crossing", () => {
    const { reqs, routes } = crossing(4.9, 5);
    routes.set("horizontal", [{ x: 0, y: 3.25 }, { x: 5, y: 3.25 }, { x: 5, y: 7 }]);
    expect(findHops(reqs, routes)).toEqual([{ x: 4.9, y: 3.25, over: "horizontal", under: "vertical" }]);
    routes.set("vertical", [{ x: 5, y: 0 }, { x: 5, y: 8 }]);
    expect(findHops(reqs, routes)).toEqual([]);
  });

  it("does not jump same-source branches or duplicate a hop over a shared vertical trunk", () => {
    const { reqs, routes } = crossing(5);
    reqs.push(req("vertical-branch", "B", { x: 5, y: -2 }, { x: 5, y: 9 }));
    routes.set("vertical-branch", [{ x: 5, y: -2 }, { x: 5, y: 9 }]);
    expect(findHops(reqs, routes)).toEqual([{ x: 5, y: 3.25, over: "horizontal", under: "vertical" }]);
    for (const r of reqs) r.src = "A";
    expect(findHops(reqs, routes)).toEqual([]);
  });
});

describe("routing around parts", () => {
  const budget = planTuning.detourBudgetMs;
  // These assert completed route geometry, not the best-effort 24 ms interactive frame budget.
  beforeEach(() => { planTuning.detourBudgetMs = Infinity; });
  afterEach(() => { planTuning.detourBudgetMs = budget; });
  const crosses = (pts: Vec[], b: { x: number; y: number; w: number; h: number }) =>
    pts.some((p, i) => {
      if (!i) return false;
      const q = pts[i - 1]!;
      if (q.y === p.y) return q.y > b.y && q.y < b.y + b.h && Math.max(q.x, p.x) > b.x && Math.min(q.x, p.x) < b.x + b.w;
      return q.x > b.x && q.x < b.x + b.w && Math.max(q.y, p.y) > b.y && Math.min(q.y, p.y) < b.y + b.h;
    });

  it.each([false, true])(
    "finds a separate four-turn return track beside a manually routed bus (rotated %s)",
    (rotated) => {
      const xy = (x: number, y: number) => (rotated ? { x: y, y: x } : { x, y });
      const bodies = [0, 33, 66, 99, 132].map((x) => ({
        ...xy(x, 0),
        w: rotated ? 22 : 20,
        h: rotated ? 20 : 22,
      }));
      const ends = { da: xy(1, 0), db: xy(-1, 0) };
      const fixed = {
        ...req("bus", "D", xy(152, 10), xy(33, 16)),
        ...ends,
        via: [xy(153, 10), xy(153, 23), xy(32, 23), xy(32, 16)],
      };
      const signal = { ...req("return", "V", xy(152, 14), xy(33, 18)), ...ends };
      const first = planRoutes([fixed, signal], bodies);
      const route = first.routes.get(signal.id)!;
      expect(first.routes.get(fixed.id)).toEqual([fixed.a, ...fixed.via, fixed.b]);
      expect(route).toHaveLength(6);
      expect(route[2]).toEqual(xy(154, 24));
      expect(route[3]).toEqual(xy(31, 24));
      const blocked = [...bodies, { ...xy(99, 23.5), w: 1, h: 1 }];
      // Compare completed plans, including the idle retry after the drag budget.
      const moved = planRoutes([fixed, signal], blocked, first, { settle: true });
      expect(moved.pending ?? 0).toBe(0);
      expect(moved.routes).toEqual(planRoutes([fixed, signal], blocked).routes);
      expect(moved.routes.get(signal.id)).not.toEqual(route);
      for (const body of blocked) expect(crosses(moved.routes.get(signal.id)!, body)).toBe(false);
    },
  );

  it("never runs a wire through a part that sits between its pins", () => {
    const body = { x: 8, y: -3, w: 4, h: 6 };
    const p = planRoutes([req("w", "A", { x: 0, y: 0 }, { x: 20, y: 0 })], [body]);
    const pts = p.routes.get("w")!;
    expect(crosses(pts, body)).toBe(false);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts.at(-1)).toEqual({ x: 20, y: 0 });
    // A detour, not a maze: at most four bends.
    expect(pts.length).toBeLessThanOrEqual(6);
  });

  it("moves a trunk column out of a part when a free column exists", () => {
    const body = { x: 4, y: 2, w: 4, h: 6 };
    const p = planRoutes([req("w", "A", { x: 0, y: 0 }, { x: 14, y: 10 })], [body]);
    expect(crosses(p.routes.get("w")!, body)).toBe(false);
  });

  it("nests stacked outputs that turn the same way instead of crossing them", () => {
    // Three outputs stacked at y = 0, 1, 2 driving three inputs further down at y = 4, 7, 10.
    const reqs = [0, 1, 2].map((i) => req(`o${i}`, `S${i}`, { x: 0, y: i }, { x: 10, y: 4 + i * 3 }));
    const p = planRoutes(reqs);
    expect(p.hops).toEqual([]);
  });

  it("keeps routes identical when no part is in the way", () => {
    expect(planRoutes(halfAdder, [{ x: 30, y: 30, w: 4, h: 4 }]).routes).toEqual(planRoutes(halfAdder).routes);
  });
});

describe("incremental trunk selection on large boards", () => {
  // Exercise the indexed path, above the compact-board lane swap threshold.
  const bus = Array.from({ length: 410 }, (_, i) => {
    const y = i * 16;
    return req("wire" + i, "source" + i, { x: 0, y }, { x: 128, y: y + 10 });
  });

  it("can improve an untouched winner when a previously occupied column clears", () => {
    const old = planRoutes(bus, [{ x: 50, y: 2, w: 28, h: 6 }]);
    expect(old.routes.get("wire0")![1]!.x).toBe(50);
    const obstacles = [{ x: 50, y: 2, w: 16, h: 6 }];
    const next = planRoutes(bus, obstacles, old);
    expect(next.routes.get("wire0")![1]!.x).toBe(66);
    expect(next.routes.get("wire1")).toBe(old.routes.get("wire1"));
    expect(next.routes).toEqual(planRoutes(bus, obstacles).routes);
  });

  it("matches a full rebuild after branch, obstacle, source and ordering changes", () => {
    const limit = planTuning.detourMaxSearches;
    planTuning.detourMaxSearches = 0;
    try {
      let routes = bus;
      let previous = planRoutes(routes);
      for (const [i, x] of [14, 15, 39, 62, 60, 61, 61.5].entries()) {
        const obstacles = [{ x, y: -1, w: 4, h: 8 }, { x: 65 - i, y: 19, w: 3, h: 6 }];
        if (i === 2) routes = [{ ...bus[0]!, b: { x: 126, y: 10 } }, ...bus.slice(1)];
        if (i === 3) routes = [{ ...bus[0]!, src: "changed" }, ...bus.slice(1)];
        if (i === 4) routes = [bus[1]!, bus[0]!, ...bus.slice(2)];
        if (i === 5) routes = bus.slice(1);
        const incremental = planRoutes(routes, obstacles, previous);
        const full = planRoutes(routes, obstacles);
        expect(incremental.routes).toEqual(full.routes);
        expect(incremental.junctions).toEqual(full.junctions);
        expect(incremental.hops).toEqual(full.hops);
        previous = incremental;
      }
    } finally {
      planTuning.detourMaxSearches = limit;
    }
  });
});

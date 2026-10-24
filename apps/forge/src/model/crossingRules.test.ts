import { describe, expect, it } from "vitest";
import { planRoutes, planTuning, type RoutePlan, type RouteReq } from "./plan";
import { bridgePolyline, crossingLift, crossingSpans } from "./wireCrossings";
import type { Vec } from "./types";

const R = { x: 1, y: 0 };
const L = { x: -1, y: 0 };
const req = (id: string, src: string, a: Vec, b: Vec): RouteReq => ({ id, src, a, da: R, b, db: L });

/** The Mini ALU's left half: A and B each feed the adder and the comparator. */
const alu = [
  req("a-add", "A", { x: 6, y: 1 }, { x: 12, y: 1 }),
  req("a-cmp", "A", { x: 6, y: 1 }, { x: 12, y: 10 }),
  req("b-add", "B", { x: 6, y: 7 }, { x: 12, y: 3 }),
  req("b-cmp", "B", { x: 6, y: 7 }, { x: 12, y: 12 }),
];

/** Every straight run of every route, with its signal. */
function runs(plan: RoutePlan, reqs: RouteReq[]) {
  const src = new Map(reqs.map((r) => [r.id, r.src]));
  const out: { src: string; a: Vec; b: Vec }[] = [];
  for (const [id, pts] of plan.routes) for (let i = 1; i < pts.length; i++) out.push({ src: src.get(id)!, a: pts[i - 1]!, b: pts[i]! });
  return out;
}

function sharedLanes(plan: RoutePlan, reqs: RouteReq[]) {
  const list = runs(plan, reqs);
  const bad: string[] = [];
  for (const s of list)
    for (const t of list) {
      if (s.src >= t.src) continue;
      const h = s.a.y === s.b.y && t.a.y === t.b.y && s.a.y === t.a.y;
      const v = s.a.x === s.b.x && t.a.x === t.b.x && s.a.x === t.a.x;
      if (!h && !v) continue;
      const k = h ? "x" : "y";
      const overlap = Math.min(Math.max(s.a[k], s.b[k]), Math.max(t.a[k], t.b[k])) - Math.max(Math.min(s.a[k], s.b[k]), Math.min(t.a[k], t.b[k]));
      if (overlap > 0) bad.push(`${s.src}/${t.src} ${h ? "row" : "column"} ${h ? s.a.y : s.a.x}`);
    }
  return bad;
}

describe("crossing vs junction", () => {
  it("a split of one signal is a junction node and never a crossing; two signals crossing are a hop and never a node", () => {
    const plan = planRoutes(alu);
    const at = (p: Vec) => `${p.x},${p.y}`;
    const nodes = new Set(plan.junctions.map(at));
    expect(plan.junctions.map((j) => j.wire[0]).sort()).toEqual(["a", "b"]);
    expect(plan.hops.length).toBeGreaterThan(0);
    for (const hop of plan.hops) {
      expect(hop.over[0], "a hop joins two different signals").not.toBe(hop.under[0]);
      expect(nodes.has(at(hop)), "a crossing is never drawn where a node is").toBe(false);
    }
  });

  it("puts the horizontal wire over the vertical one, every time (2D gaps the vertical, 3D lifts the horizontal)", () => {
    const plan = planRoutes(alu);
    for (const hop of plan.hops) {
      const over = plan.routes.get(hop.over)!, under = plan.routes.get(hop.under)!;
      const along = (pts: Vec[], horizontal: boolean) => pts.some((p, i) => i > 0 && (horizontal
        ? p.y === hop.y && pts[i - 1]!.y === hop.y && Math.min(p.x, pts[i - 1]!.x) < hop.x && Math.max(p.x, pts[i - 1]!.x) > hop.x
        : p.x === hop.x && pts[i - 1]!.x === hop.x && Math.min(p.y, pts[i - 1]!.y) < hop.y && Math.max(p.y, pts[i - 1]!.y) > hop.y));
      expect(along(over, true)).toBe(true);
      expect(along(under, false)).toBe(true);
    }
  });
});

describe("router nudges", () => {
  it("keeps every crossing at least two grid steps from a junction and from the trunk's bend", () => {
    const plan = planRoutes(alu);
    const columns = new Map<string, number>();
    for (const [id, pts] of plan.routes) if (pts.length > 2) columns.set(id[0]!, pts[1]!.x);
    for (const hop of plan.hops) {
      for (const j of plan.junctions) expect(Math.abs(hop.x - j.x) + Math.abs(hop.y - j.y), `crossing ${hop.x},${hop.y} by node ${j.x},${j.y}`).toBeGreaterThan(1);
      // The over-wire's own bend (its trunk column) is not right beside the crossing, so 3D has room for ramps.
      expect(Math.abs(hop.x - columns.get(hop.over[0]!)!)).toBeGreaterThan(1);
    }
  });

  it("never leaves two signals on one line once the board settles, even after a frame-budgeted edit", () => {
    // Six signals into six lights in reverse order: every trunk wants its neighbour's lane.
    const reqs = [0, 1, 2, 3, 4, 5].map((i) => req(`w${i}`, `S${i}`, { x: 4, y: 1 + i * 4 }, { x: 30, y: 1 + (5 - i) * 4 }));
    const saved = { ...planTuning };
    try {
      // An edit that ran out of time leaves detours undone and says so.
      planTuning.detourMaxSearches = 0;
      let plan = planRoutes(reqs.slice(0, 5));
      plan = planRoutes(reqs, [], plan);
      expect(plan.pending).toBeGreaterThan(0);
      expect(sharedLanes(plan, reqs).length).toBeGreaterThan(0);
      // The idle settle pass finishes them.
      Object.assign(planTuning, saved, { detourBudgetMs: Infinity });
      const settled = planRoutes(reqs, [], plan, { settle: true });
      expect(settled.pending).toBe(0);
      expect(sharedLanes(settled, reqs)).toEqual([]);
    } finally {
      Object.assign(planTuning, saved);
    }
  });

  it("never turns a detour on another signal's wire (no false T)", () => {
    const reqs = [0, 1, 2, 3].map((i) => req(`w${i}`, `S${i}`, { x: 4, y: 1 + i * 4 }, { x: 24, y: 1 + (3 - i) * 4 }));
    const saved = { ...planTuning };
    try {
      planTuning.detourBudgetMs = Infinity;
      const plan = planRoutes(reqs);
      const list = runs(plan, reqs);
      for (const [id, pts] of plan.routes)
        for (let i = 1; i < pts.length - 1; i++) {
          const p = pts[i]!, mine = reqs.find((r) => r.id === id)!.src;
          const onOther = list.some((s) => s.src !== mine && Math.min(s.a.x, s.b.x) <= p.x && p.x <= Math.max(s.a.x, s.b.x) && Math.min(s.a.y, s.b.y) <= p.y && p.y <= Math.max(s.a.y, s.b.y));
          expect(onOther, `${id} bends at ${p.x},${p.y} on another signal`).toBe(false);
        }
    } finally {
      Object.assign(planTuning, saved);
    }
  });
});

describe("3D overpass shape", () => {
  it("climbs a short straight ramp, runs flat over the crossing with a deck on each side, then comes down", () => {
    const line = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    const [span] = crossingSpans(line, [{ x: 50, y: 0 }], 7, 5);
    expect(span).toEqual({ x0: 38, riseEnd: 45, fallStart: 55, x1: 62, y: 0 });
    for (const x of [45, 48, 50, 52, 55]) expect(crossingLift(span!, x)).toBe(1);
    // Straight ramps: the lift grows linearly, never a wave.
    expect(crossingLift(span!, 41.5)).toBeCloseTo(0.5);
    expect(crossingLift(span!, 39.75)).toBeCloseTo(0.25);
    const pts = bridgePolyline(line, [span!], 2);
    expect(pts.map((p) => [p.x, p.lift])).toEqual([[0, 0], [38, 0], [45, 2], [55, 2], [62, 0], [100, 0]]);
  });

  it("shortens the deck, not the ramp, next to a bend", () => {
    const [span] = crossingSpans([{ x: 0, y: 0 }, { x: 60, y: 0 }], [{ x: 54, y: 0 }], 7, 5);
    expect(span!.x1).toBeLessThanOrEqual(60);
    expect(span!.x1 - span!.fallStart).toBeGreaterThan(0);
    expect(crossingLift(span!, 54)).toBe(1);
  });
});

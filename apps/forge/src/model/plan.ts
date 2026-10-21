import type { Vec } from "./types";
import { cleanVia, routeVia, routeWire } from "./geometry";
import { chooseRouteColumn } from "./planColumns";
import { clearsWireBody, feedbackRoute, type WireBody } from "./feedbackRoute";

/**
 * Route a whole circuit at once, the way a textbook draws it:
 * - one TRUNK per signal: a source feeding several inputs gets a single vertical spine that branches;
 * - LANES: two different signals never share a vertical column (one shifts over);
 * - JUNCTION dots where a trunk branches, so a split is never mistaken for a crossing;
 * - HOPS where two different signals cross, so a crossing is never mistaken for a connection.
 * Wires with manual waypoints keep their own route. Everything is in grid units.
 */
export interface RouteReq {
  id: string;
  /** Source pin key: wires sharing it are the same signal. */
  src: string;
  a: Vec;
  da: Vec;
  b: Vec;
  db: Vec;
  via?: unknown;
  /** Feedback terminals share this body; automatic routes must stay outside it. */
  body?: WireBody;
}

export interface Hop {
  x: number;
  y: number;
  /** Wire whose horizontal segment hops over. Coincident fanout branches each need their own hop. */
  over: string;
  /** Wire running underneath (vertical). */
  under: string;
}

export interface RoutePlan {
  routes: Map<string, Vec[]>;
  /** Branch points, with one wire of the branching signal (for its colour). */
  junctions: { x: number; y: number; wire: string }[];
  hops: Hop[];
}

const EPS = 1e-6;
const same = (a: number, b: number) => Math.abs(a - b) < EPS;

function tidy(points: Vec[]): Vec[] {
  const out: Vec[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && same(last.x, p.x) && same(last.y, p.y)) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2]!;
      const b = out[out.length - 1]!;
      if ((same(a.x, b.x) && same(b.x, p.x)) || (same(a.y, b.y) && same(b.y, p.y))) {
        out[out.length - 1] = p;
        continue;
      }
    }
    out.push(p);
  }
  return out;
}

/** Left-to-right (or right-to-left) between facing horizontal pins: the case trunks handle. */
function forward(r: RouteReq) {
  if (r.da.y !== 0 || r.db.y !== 0 || r.da.x !== -r.db.x) return false;
  return r.da.x > 0 ? r.b.x >= r.a.x + 2 : r.b.x <= r.a.x - 2;
}

interface Trunk {
  reqs: RouteReq[];
  a: Vec;
  dir: number;
  x: number;
  lo: number;
  hi: number;
  y0: number;
  y1: number;
}

export function planRoutes(reqs: RouteReq[]): RoutePlan {
  const routes = new Map<string, Vec[]>();
  const junctions: RoutePlan["junctions"] = [];
  const groups = new Map<string, RouteReq[]>();
  for (const r of reqs) {
    const via = r.via === undefined ? null : cleanVia(r.via);
    const manual = via && routeVia(r.a, r.da, r.b, r.db, via);
    if (r.body) routes.set(r.id, manual && clearsWireBody(manual, r.body) ? manual : feedbackRoute(r.a, r.da, r.b, r.db, r.body));
    else if (manual) routes.set(r.id, manual);
    else if (forward(r)) {
      const group = groups.get(r.src);
      if (group) group.push(r);
      else groups.set(r.src, [r]);
    }
    else routes.set(r.id, routeWire(r.a, r.da, r.b, r.db));
  }

  // One trunk per signal, in the column closest to the source that every branch can reach.
  const trunks: Trunk[] = [];
  for (const list of groups.values()) {
    const a = list[0]!.a;
    const dir = list[0]!.da.x;
    if (list.length === 1 && same(list[0]!.b.y, a.y)) {
      routes.set(list[0]!.id, [a, list[0]!.b]);
      continue;
    }
    const near = dir > 0 ? Math.min(...list.map((r) => r.b.x)) : Math.max(...list.map((r) => r.b.x));
    const lo = dir > 0 ? a.x + 1 : near + 1;
    const hi = dir > 0 ? near - 1 : a.x - 1;
    const x = Math.round((a.x + near) / 2);
    const ys = [a.y, ...list.map((r) => r.b.y)];
    trunks.push({ reqs: list, a, dir, x, lo, hi, y0: Math.min(...ys), y1: Math.max(...ys) });
  }

  // Lanes: two signals never share a column where their spans overlap, and never run along the same
  // row (a trunk's stub and branches are horizontal runs too). Each trunk takes the overlap-free column
  // closest to its ideal spot; longer trunks choose first.
  trunks.sort((p, q) => q.y1 - q.y0 - (p.y1 - p.y0) || p.a.y - q.a.y);
  const cols = new Map<number, { y0: number; y1: number }[]>();
  const rows = new Map<number, { x0: number; x1: number }[]>();
  const add = <T,>(m: Map<number, T[]>, k: number, v: T) => {
    const values = m.get(k);
    if (values) values.push(v);
    else m.set(k, [v]);
  };
  const runs = (t: Trunk, x: number) => [
    { y: t.a.y, x0: Math.min(t.a.x, x), x1: Math.max(t.a.x, x) },
    ...t.reqs.map((r) => ({ y: r.b.y, x0: Math.min(x, r.b.x), x1: Math.max(x, r.b.x) })),
  ];
  const overlaps = (t: Trunk, x: number) => {
    let n = 0;
    for (const s2 of cols.get(x) ?? []) if (!(t.y1 < s2.y0 || t.y0 > s2.y1)) n++;
    for (const h of runs(t, x)) for (const s2 of rows.get(h.y) ?? []) if (h.x1 > s2.x0 + EPS && h.x0 < s2.x1 - EPS) n++;
    return n;
  };
  for (const t of trunks) {
    const pick = chooseRouteColumn(t.lo, t.hi, t.x, (column) => overlaps(t, column));
    t.x = pick;
    add(cols, pick, { y0: t.y0, y1: t.y1 });
    for (const h of runs(t, pick)) add(rows, h.y, { x0: h.x0, x1: h.x1 });
    for (const r of t.reqs) routes.set(r.id, tidy([r.a, { x: pick, y: r.a.y }, { x: pick, y: r.b.y }, r.b]));
    if (t.reqs.length < 2) continue;
    // A point on the trunk is a junction when three or more arms meet there.
    const branchRows = new Set([t.a.y, ...t.reqs.map((r) => r.b.y)]);
    for (const y of branchRows) {
      const arms = (y > t.y0 ? 1 : 0) + (y < t.y1 ? 1 : 0) + (same(y, t.a.y) ? 1 : 0) + (t.reqs.some((r) => same(r.b.y, y)) ? 1 : 0);
      if (arms >= 3) junctions.push({ x: pick, y, wire: t.reqs[0]!.id });
    }
  }

  return { routes, junctions, hops: findHops(reqs, routes) };
}

/** Where a horizontal run of one signal crosses a vertical run of another (not at their ends). */
export function findHops(reqs: RouteReq[], routes: Map<string, Vec[]>): Hop[] {
  const srcOf = new Map(reqs.map((r) => [r.id, r.src]));
  const vert = new Map<number, { y0: number; y1: number; id: string }[]>();
  const horiz: { y: number; x0: number; x1: number; id: string }[] = [];
  for (const [id, pts] of routes) {
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1]!;
      const q = pts[i]!;
      if (same(p.x, q.x) && !same(p.y, q.y)) {
        const x = p.x;
        const segment = { y0: Math.min(p.y, q.y), y1: Math.max(p.y, q.y), id };
        const column = vert.get(x);
        if (column) column.push(segment);
        else vert.set(x, [segment]);
      } else if (same(p.y, q.y) && !same(p.x, q.x)) horiz.push({ y: p.y, x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), id });
    }
  }
  const columns = [...vert.keys()].sort((a, b) => a - b);
  const hops: Hop[] = [];
  const seen = new Set<string>();
  for (const h of horiz) {
    // Visit actual route columns: manual routes can use fractional coordinates. Searching these
    // columns also avoids walking every grid cell when a wire spans a large empty canvas.
    let lo = 0;
    let hi = columns.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (columns[mid]! <= h.x0 + EPS) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < columns.length && columns[i]! < h.x1 - EPS; i++) {
      const x = columns[i]!;
      for (const v of vert.get(x) ?? []) {
        if (!(h.y > v.y0 + EPS && h.y < v.y1 - EPS)) continue;
        if (srcOf.get(v.id) === srcOf.get(h.id)) continue;
        // Every drawn branch must lift. Deduplicating only by position leaves a coincident branch
        // flat across the crossing and makes the jump look connected again.
        const key = JSON.stringify([h.id, x, h.y]);
        if (seen.has(key)) continue;
        seen.add(key);
        hops.push({ x, y: h.y, over: h.id, under: v.id });
      }
    }
  }
  return hops;
}

import type { Vec } from "./types";
import { cleanVia, routeVia, routeWire } from "./geometry";
import { chooseRouteColumn } from "./planColumns";
import { clearsWireBody, feedbackRoute, type WireBody } from "./feedbackRoute";

export type { WireBody };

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

export function planRoutes(reqs: RouteReq[], obstacles: readonly WireBody[] = []): RoutePlan {
  const routes = new Map<string, Vec[]>();
  const junctions: RoutePlan["junctions"] = [];
  const groups = new Map<string, RouteReq[]>();
  const bodies = new BodyIndex(obstacles);
  /** Automatic routes that still cut through a part; they get a detour search at the end. */
  const blocked: RouteReq[] = [];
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
    else {
      const pts = routeWire(r.a, r.da, r.b, r.db);
      routes.set(r.id, pts);
      if (bodies.size && bodies.hits(pts)) blocked.push(r);
    }
  }

  // One trunk per signal, in the column closest to the source that every branch can reach.
  const trunks: Trunk[] = [];
  for (const list of groups.values()) {
    const a = list[0]!.a;
    const dir = list[0]!.da.x;
    if (list.length === 1 && same(list[0]!.b.y, a.y)) {
      routes.set(list[0]!.id, [a, list[0]!.b]);
      if (bodies.size && bodies.hits([a, list[0]!.b])) blocked.push(list[0]!);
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
  /** A trunk column that would run a wire through a part costs less than a shared lane, more than any detour. */
  const bodyCost = (t: Trunk, x: number) => {
    if (!bodies.size) return 0;
    let n = 0;
    for (const h of runs(t, x)) n += bodies.count({ x: h.x0, y: h.y }, { x: h.x1, y: h.y });
    n += bodies.count({ x, y: t.y0 }, { x, y: t.y1 });
    return n;
  };
  /** How many of `overlaps`' hits are the trunk meeting its own entries in the lane maps. */
  const countSelf = (t: Trunk, x: number) => {
    const own = runs(t, x);
    let n = 1;
    for (const h of own) for (const h2 of own) if (h.y === h2.y && h.x1 > h2.x0 + EPS && h.x0 < h2.x1 - EPS) n++;
    return n;
  };
  for (const t of trunks) {
    const pick = chooseRouteColumn(t.lo, t.hi, t.x, (column) => overlaps(t, column) + bodyCost(t, column) * 0.4);
    t.x = pick;
    add(cols, pick, { y0: t.y0, y1: t.y1 });
    for (const h of runs(t, pick)) add(rows, h.y, { x0: h.x0, x1: h.x1 });
  }
  // Order neighbouring lanes so they nest instead of crossing (the top signal turns last when going down).
  if (trunks.length <= SWAP_LIMIT) untangle(trunks, (t, x) => overlaps(t, x) + bodyCost(t, x), cols, rows, runs);
  for (const t of trunks) {
    const pick = t.x;
    for (const r of t.reqs) routes.set(r.id, tidy([r.a, { x: pick, y: r.a.y }, { x: pick, y: r.b.y }, r.b]));
    // A trunk that had to share a column or row with another signal would look connected to it:
    // send it to the detour search, which keeps lanes apart.
    if (bodyCost(t, pick) > 0 || overlaps(t, pick) > countSelf(t, pick)) {
      blocked.push(...t.reqs);
      continue;
    }
    if (t.reqs.length < 2) continue;
    // A point on the trunk is a junction when three or more arms meet there.
    const branchRows = new Set([t.a.y, ...t.reqs.map((r) => r.b.y)]);
    for (const y of branchRows) {
      const arms = (y > t.y0 ? 1 : 0) + (y < t.y1 ? 1 : 0) + (same(y, t.a.y) ? 1 : 0) + (t.reqs.some((r) => same(r.b.y, y)) ? 1 : 0);
      if (arms >= 3) junctions.push({ x: pick, y, wire: t.reqs[0]!.id });
    }
  }

  if (blocked.length) detour(blocked, routes, junctions, bodies, reqs);
  return { routes, junctions, hops: findHops(reqs, routes) };
}

/* ---------- Lane order: swap trunk columns when that removes crossings ---------- */

const SWAP_LIMIT = 400;

type Runs = (t: Trunk, x: number) => { y: number; x0: number; x1: number }[];

function trunkCrossings(t: Trunk, x: number, u: Trunk, ux: number, runs: Runs) {
  let n = 0;
  const cross = (h: { y: number; x0: number; x1: number }, vx: number, y0: number, y1: number) => h.y > y0 + EPS && h.y < y1 - EPS && vx > h.x0 + EPS && vx < h.x1 - EPS;
  for (const h of runs(t, x)) if (cross(h, ux, u.y0, u.y1)) n++;
  for (const h of runs(u, ux)) if (cross(h, x, t.y0, t.y1)) n++;
  return n;
}

function untangle(
  trunks: Trunk[],
  cost: (t: Trunk, x: number) => number,
  cols: Map<number, { y0: number; y1: number }[]>,
  rows: Map<number, { x0: number; x1: number }[]>,
  runs: Runs,
) {
  const take = <T,>(m: Map<number, T[]>, k: number, match: (v: T) => boolean) => {
    const list = m.get(k);
    if (!list) return;
    const i = list.findIndex(match);
    if (i >= 0) list.splice(i, 1);
  };
  const place = (t: Trunk, x: number, on: boolean) => {
    if (on) {
      const col = cols.get(x);
      if (col) col.push({ y0: t.y0, y1: t.y1 });
      else cols.set(x, [{ y0: t.y0, y1: t.y1 }]);
      for (const h of runs(t, x)) {
        const row = rows.get(h.y);
        if (row) row.push({ x0: h.x0, x1: h.x1 });
        else rows.set(h.y, [{ x0: h.x0, x1: h.x1 }]);
      }
    } else {
      take(cols, x, (v) => v.y0 === t.y0 && v.y1 === t.y1);
      for (const h of runs(t, x)) take(rows, h.y, (v) => v.x0 === h.x0 && v.x1 === h.x1);
    }
  };
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (let i = 0; i < trunks.length; i++) {
      const t = trunks[i]!;
      for (let j = i + 1; j < trunks.length; j++) {
        const u = trunks[j]!;
        if (t.x === u.x || t.y1 <= u.y0 || u.y1 <= t.y0 || t.dir !== u.dir) continue;
        if (u.x < t.lo || u.x > t.hi || t.x < u.lo || t.x > u.hi) continue;
        const now = trunkCrossings(t, t.x, u, u.x, runs);
        if (!now || trunkCrossings(t, u.x, u, t.x, runs) >= now) continue;
        place(t, t.x, false);
        place(u, u.x, false);
        const before = cost(t, t.x) + cost(u, u.x);
        const after = cost(t, u.x) + cost(u, t.x);
        if (after <= before) {
          const x = t.x;
          t.x = u.x;
          u.x = x;
          changed = true;
        }
        place(t, t.x, true);
        place(u, u.x, true);
      }
    }
    if (!changed) break;
  }
}

/* ---------- Detours around parts: a small grid search with bend and lane costs ---------- */

/** Part interiors, bucketed so a segment only tests nearby parts. */
export class BodyIndex {
  private cells = new Map<string, WireBody[]>();
  readonly size: number;
  private static CELL = 8;
  constructor(readonly list: readonly WireBody[]) {
    this.size = list.length;
    for (const b of list) {
      for (let cx = Math.floor(b.x / BodyIndex.CELL); cx <= Math.floor((b.x + b.w) / BodyIndex.CELL); cx++)
        for (let cy = Math.floor(b.y / BodyIndex.CELL); cy <= Math.floor((b.y + b.h) / BodyIndex.CELL); cy++) {
          const key = `${cx},${cy}`;
          const cell = this.cells.get(key);
          if (cell) cell.push(b);
          else this.cells.set(key, [b]);
        }
    }
  }
  private near(x0: number, y0: number, x1: number, y1: number) {
    const out = new Set<WireBody>();
    const C = BodyIndex.CELL;
    for (let cx = Math.floor(Math.min(x0, x1) / C); cx <= Math.floor(Math.max(x0, x1) / C); cx++)
      for (let cy = Math.floor(Math.min(y0, y1) / C); cy <= Math.floor(Math.max(y0, y1) / C); cy++) for (const b of this.cells.get(`${cx},${cy}`) ?? []) out.add(b);
    return out;
  }
  /** Parts whose interior an orthogonal segment passes through (touching an edge or a pin is fine). */
  count(a: Vec, b: Vec) {
    if (!this.size) return 0;
    let n = 0;
    for (const body of this.near(a.x, a.y, b.x, b.y)) if (!clearsWireBody([a, b], body)) n++;
    return n;
  }
  hits(points: readonly Vec[]) {
    for (let i = 1; i < points.length; i++) if (this.count(points[i - 1]!, points[i]!)) return true;
    return false;
  }
  /** Inside a part grown by `pad` on every side. */
  inside(x: number, y: number, pad: number) {
    for (const b of this.near(x - pad, y - pad, x + pad, y + pad)) if (x > b.x - pad + EPS && x < b.x + b.w + pad - EPS && y > b.y - pad + EPS && y < b.y + b.h + pad - EPS) return true;
    return false;
  }
}

const DETOUR_BUDGET_MS = 24;
const DETOUR_NODES = 24000;
const BEND = 2.5;
const SHARED_LANE = 4;
const CROSSING = 0.6;
const REUSE = 0.15;

/** Unit-edge occupancy of finished routes: which signal runs along each grid edge. */
function edgeKey(x: number, y: number, horizontal: boolean) {
  return `${Math.round(x * 100)},${Math.round(y * 100)},${horizontal ? "h" : "v"}`;
}

/** Occupancy is tracked in half-grid edges: pins sit on half-grid points, so whole-grid edges miss short overlaps. */
const STEP = 0.5;

function rasterize(points: readonly Vec[], visit: (x: number, y: number, horizontal: boolean) => void) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    if (same(a.y, b.y)) {
      const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
      for (let x = Math.ceil((lo - EPS) / STEP) * STEP; x + STEP <= hi + EPS; x += STEP) visit(x, a.y, true);
    } else if (same(a.x, b.x)) {
      const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
      for (let y = Math.ceil((lo - EPS) / STEP) * STEP; y + STEP <= hi + EPS; y += STEP) visit(a.x, y, false);
    }
  }
}

/** The other signal (if any) already running along a straight piece, and whether this signal already owns all of it. */
function laneUse(lanes: Map<string, string>, src: string, x0: number, y0: number, x1: number, y1: number) {
  let other: string | undefined;
  let mine = true;
  rasterize([{ x: x0, y: y0 }, { x: x1, y: y1 }], (x, y, h) => {
    const owner = lanes.get(edgeKey(x, y, h));
    if (owner !== src) mine = false;
    if (owner && owner !== src) other = owner;
  });
  return { other, mine };
}

function detour(blocked: RouteReq[], routes: Map<string, Vec[]>, junctions: RoutePlan["junctions"], bodies: BodyIndex, all: RouteReq[]) {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  const srcOf = new Map(all.map((r) => [r.id, r.src]));
  const lanes = new Map<string, string>();
  const redo = new Set(blocked.map((r) => r.id));
  const occupy = (id: string, pts: readonly Vec[]) => rasterize(pts, (x, y, h) => lanes.set(edgeKey(x, y, h), srcOf.get(id) ?? id));
  for (const [id, pts] of routes) if (!redo.has(id)) occupy(id, pts);
  // Longer connections first: they have the fewest good options.
  const order = [...blocked].sort((p, q) => Math.abs(q.b.x - q.a.x) + Math.abs(q.b.y - q.a.y) - (Math.abs(p.b.x - p.a.x) + Math.abs(p.b.y - p.a.y)));
  const done = new Map<string, Vec[][]>();
  for (const r of order) {
    if (now() - start > DETOUR_BUDGET_MS) break;
    const found = search(r, bodies, lanes) ?? search(r, bodies, lanes, 12);
    if (!found) continue;
    // Branches of one signal share their first steps: mark where this one leaves the others.
    const siblings = done.get(r.src);
    if (siblings) {
      const shared = new Set<string>();
      for (const sibling of siblings) rasterize(sibling, (x, y, h) => shared.add(edgeKey(x, y, h)));
      const split = divergence(found, shared);
      if (split) junctions.push({ x: split.x, y: split.y, wire: r.id });
      siblings.push(found);
    } else done.set(r.src, [found]);
    routes.set(r.id, found);
    occupy(r.id, found);
  }
}

/** Walking from the driver, the first point where a route leaves edges it shares with its siblings. */
function divergence(points: readonly Vec[], shared: Set<string>): Vec | null {
  let sharing = false;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    const horizontal = same(a.y, b.y);
    const length = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
    for (let t = 0; t + STEP <= length + EPS; t += STEP) {
      const x = a.x + sx * t, y = a.y + sy * t;
      const k = edgeKey(Math.min(x, x + sx * STEP), Math.min(y, y + sy * STEP), horizontal);
      if (shared.has(k)) sharing = true;
      else return sharing ? { x, y } : null;
    }
  }
  return null;
}

interface Node {
  i: number;
  j: number;
  d: number;
  g: number;
  f: number;
  prev: Node | null;
}

/** A* over the grid lines near the two pins, avoiding part interiors. */
function search(r: RouteReq, bodies: BodyIndex, lanes: Map<string, string>, margin = 5): Vec[] | null {
  const s = { x: r.a.x + r.da.x, y: r.a.y + r.da.y };
  const e = { x: r.b.x + r.db.x, y: r.b.y + r.db.y };
  const xs = new Set<number>([s.x, e.x]);
  const ys = new Set<number>([s.y, e.y]);
  for (let x = Math.floor(Math.min(s.x, e.x)) - margin; x <= Math.ceil(Math.max(s.x, e.x)) + margin; x++) xs.add(x);
  for (let y = Math.floor(Math.min(s.y, e.y)) - margin; y <= Math.ceil(Math.max(s.y, e.y)) + margin; y++) ys.add(y);
  const X = [...xs].sort((p, q) => p - q);
  const Y = [...ys].sort((p, q) => p - q);
  const si = X.indexOf(s.x), sj = Y.indexOf(s.y), ei = X.indexOf(e.x), ej = Y.indexOf(e.y);
  const free = (i: number, j: number) => !bodies.inside(X[i]!, Y[j]!, 0.5);
  if (!free(si, sj) || !free(ei, ej)) return null;
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
  const endDir = DIRS.findIndex(([dx, dy]) => dx === -r.db.x && dy === -r.db.y);
  const startDir = DIRS.findIndex(([dx, dy]) => dx === r.da.x && dy === r.da.y);
  const h = (i: number, j: number) => Math.abs(X[i]! - e.x) + Math.abs(Y[j]! - e.y);
  const best = new Map<number, number>();
  const key = (i: number, j: number, d: number) => (i * Y.length + j) * 5 + d;
  const open: Node[] = [{ i: si, j: sj, d: startDir, g: 0, f: h(si, sj), prev: null }];
  let pops = 0;
  while (open.length) {
    // Small open sets: a linear minimum is simpler and fast enough here.
    let k = 0;
    for (let n = 1; n < open.length; n++) if (open[n]!.f < open[k]!.f) k = n;
    const cur = open[k]!;
    open[k] = open[open.length - 1]!;
    open.pop();
    if (++pops > DETOUR_NODES) return null;
    if (cur.i === ei && cur.j === ej) {
      const pts: Vec[] = [];
      for (let n: Node | null = cur; n; n = n.prev) pts.push({ x: X[n.i]!, y: Y[n.j]! });
      pts.reverse();
      return tidy([r.a, ...pts, r.b]);
    }
    for (let d = 0; d < 4; d++) {
      if (cur.d >= 0 && d === (cur.d + 2) % 4) continue;
      const [dx, dy] = DIRS[d]!;
      const i = cur.i + dx, j = cur.j + dy;
      if (i < 0 || j < 0 || i >= X.length || j >= Y.length || !free(i, j)) continue;
      const x0 = X[cur.i]!, y0 = Y[cur.j]!, x1 = X[i]!, y1 = Y[j]!;
      if (bodies.inside((x0 + x1) / 2, (y0 + y1) / 2, 0.5)) continue;
      const length = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      const horizontal = dy === 0;
      const lane = laneUse(lanes, r.src, x0, y0, x1, y1);
      const across = lanes.get(edgeKey(x1, y1, !horizontal)) ?? lanes.get(edgeKey(x1 - (horizontal ? 0 : STEP), y1 - (horizontal ? STEP : 0), !horizontal));
      let g = cur.g + (lane.mine ? length * REUSE : length) + (lane.other ? SHARED_LANE * length : 0) + (across && across !== r.src ? CROSSING : 0);
      if (cur.d >= 0 && d !== cur.d) g += BEND;
      if (i === ei && j === ej && d !== endDir) g += BEND * 2;
      const id = key(i, j, d);
      if ((best.get(id) ?? Infinity) <= g) continue;
      best.set(id, g);
      open.push({ i, j, d, g, f: g + h(i, j), prev: cur });
    }
  }
  return null;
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

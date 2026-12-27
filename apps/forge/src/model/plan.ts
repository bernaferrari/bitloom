import { manualJunctions } from "./manualJunctions";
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
 *
 * Passing the previous plan makes a re-plan incremental: every decision whose inputs did not change
 * (the same wire, and nothing it looked at moved) is reused, so dragging one part of a 5,000-part
 * design re-routes only what that part touches. The result is the same as planning from scratch.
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
  /** Detours the time budget left undone (lanes may still be shared): re-plan with `settle` when idle. */
  readonly pending?: number;
  /** Branch points, with one wire of the branching signal (for its colour). */
  junctions: { x: number; y: number; wire: string }[];
  hops: Hop[];
}

/**
 * Detours are a best-effort search with a time budget per plan, so a huge design never freezes
 * the editor. Tests can raise the budget (or cap the number of searches) to get exact plans.
 */
export const planTuning = { detourBudgetMs: 24, dragDetourBudgetMs: 6, detourMaxSearches: Infinity };

const EPS = 1e-6;
const same = (a: number, b: number) => Math.abs(a - b) < EPS;

/** Rows on a trunk's column where three or more arms meet: its junction nodes. */
function nodeRows(t: { a: Vec; reqs: RouteReq[]; y0: number; y1: number }): number[] {
  if (t.reqs.length < 2) return [];
  const out: number[] = [];
  const rows = new Set([t.a.y, ...t.reqs.map((r) => r.b.y)]);
  for (const y of rows) {
    // A point on the trunk is a junction when three or more arms meet there.
    // Every row except the source row was added by a branch.
    const hasBranch = y !== t.a.y || t.reqs.some((r) => same(r.b.y, y));
    const arms = (y > t.y0 ? 1 : 0) + (y < t.y1 ? 1 : 0) + (same(y, t.a.y) ? 1 : 0) + (hasBranch ? 1 : 0);
    if (arms >= 3) out.push(y);
  }
  return out;
}

/** One crossing a grid step from a junction costs a few columns of distance: worth a nudge, never a shared lane. */
const NEAR_NODE = 0.003;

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

/* ---------- Boxes (closed, grid units) for "did anything this decision looked at change?" ---------- */

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const PAD = 1;

function boxOf(points: readonly Vec[]): Box {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of points) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, y0, x1, y1 };
}

const bodyBox = (b: WireBody): Box => ({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h });
const meets = (a: Box, b: Box) => a.x0 <= b.x1 + PAD && a.x1 >= b.x0 - PAD && a.y0 <= b.y1 + PAD && a.y1 >= b.y0 - PAD;

/** Changed regions, bucketed so a test only looks at nearby changes. */
class Dirty {
  private all: (Box & { verticalEdge?: boolean })[] = [];
  private cells = new Map<number, Box[]>();
  private static CELL = 64;
  /** Everything is dirty: a plan from scratch. */
  constructor(readonly everything = false) {}
  get size() {
    return this.all.length;
  }
  addAll(other: Dirty) {
    for (const b of other.all) this.add(b);
  }
  add(b: (Box & { verticalEdge?: boolean }) | null | undefined) {
    if (!b || this.everything || !Number.isFinite(b.x0)) return;
    this.all.push(b);
    const C = Dirty.CELL;
    const cx0 = Math.floor((b.x0 - PAD) / C), cx1 = Math.floor((b.x1 + PAD) / C);
    const cy0 = Math.floor((b.y0 - PAD) / C), cy1 = Math.floor((b.y1 + PAD) / C);
    // A huge change (or a long wire) is tested directly instead of filling thousands of cells.
    if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > 64) {
      const list = this.cells.get(HUGE);
      if (list) list.push(b);
      else this.cells.set(HUGE, [b]);
      return;
    }
    for (let cx = cx0; cx <= cx1; cx++)
      for (let cy = cy0; cy <= cy1; cy++) {
        const k = cellKey(cx, cy);
        const list = this.cells.get(k);
        if (list) list.push(b);
        else this.cells.set(k, [b]);
      }
  }
  /**
   * A changed body or lane between two branch rows can affect only the vertical
   * runs crossing its columns, plus neighbours used by nearNodes. If the old
   * winner was untouched, it still beats every other untouched column. Edits
   * along a branch, or to the winner itself, require the full search.
   */
  alternatives(t: Trunk, memo: TrunkMemo): Set<number> | undefined {
    if (this.all.length > 32 || !Number.isInteger(t.lo) || !Number.isInteger(t.hi) || t.hi - t.lo < 16) return;
    const candidates = new Set([memo.pick]);
    for (const d of this.all) {
      if (!meets(d, memo.foot)) continue;
      // A horizontally translated body can only change a horizontal overlap
      // if one of the run's two endpoints crosses a moving vertical edge.
      const touchesEnd = (p: Vec) => p.y >= d.y0 - PAD && p.y <= d.y1 + PAD &&
        (!d.verticalEdge || (p.x >= d.x0 - PAD && p.x <= d.x1 + PAD));
      if (touchesEnd(t.a) || t.reqs.some(r => touchesEnd(r.b))) return;
      const lo = Math.max(t.lo, Math.ceil(d.x0 - PAD));
      const hi = Math.min(t.hi, Math.floor(d.x1 + PAD));
      if ((lo <= memo.pick && memo.pick <= hi) || hi - lo > 16) return;
      for (let x = lo; x <= hi; x++) candidates.add(x);
    }
    return candidates;
  }

  hits(b: Box): boolean {
    if (this.everything) return true;
    if (!this.all.length) return false;
    for (const d of this.cells.get(HUGE) ?? []) if (meets(d, b)) return true;
    const C = Dirty.CELL;
    const cx0 = Math.floor((b.x0 - PAD) / C), cx1 = Math.floor((b.x1 + PAD) / C);
    const cy0 = Math.floor((b.y0 - PAD) / C), cy1 = Math.floor((b.y1 + PAD) / C);
    if ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) > this.all.length) {
      for (const d of this.all) if (meets(d, b)) return true;
      return false;
    }
    for (let cx = cx0; cx <= cx1; cx++)
      for (let cy = cy0; cy <= cy1; cy++) for (const d of this.cells.get(cellKey(cx, cy)) ?? []) if (meets(d, b)) return true;
    return false;
  }
}

/** One number per grid cell (cells are coarse, so this never collides for real coordinates). */
const cellKey = (cx: number, cy: number) => cx * 4194304 + cy;
const HUGE = Number.MAX_SAFE_INTEGER;

/* ---------- Memory of the previous plan ---------- */

type Category = "body" | "manual" | "plain" | "single" | "trunk";

interface ReqMemo {
  req: RouteReq;
  cat: Category;
  pts: Vec[];
  blocked: boolean;
}

interface TrunkMemo {
  reqs: RouteReq[];
  nodeRows: number[];
  nodeSpans?: { y: number; x0: number; x1: number }[];
  pick: number;
  /** Where its runs lie at that column (what it occupies and what its own checks look at). */
  foot: Box;
  blocked: boolean;
  junctions: RoutePlan["junctions"];
  routes: Vec[][];
}

interface DetourMemo {
  req: RouteReq;
  attempted: boolean;
  found: Vec[] | null;
  /** The search window that produced the result. */
  window: Box | null;
  junction: { x: number; y: number } | null;
  siblings: string[];
}

interface PlanState {
  reqs: Map<string, ReqMemo>;
  trunks: Map<string, TrunkMemo>;
  /** Trunk order and count: incremental column choice needs the same (no untangle) regime. */
  untangled: boolean;
  detours: Map<string, DetourMemo>;
  redo: Set<string>;
  obstacles: readonly WireBody[];
  routes: Map<string, Vec[]>;
  srcOf: Map<string, string>;
  index: SegmentIndex;
  /** Crossings per wire, once someone asked for them (they are computed lazily). */
  hops: Map<string, Hop[]> | null;
  hopList: Hop[] | null;
  /** The plan this one was made from, while its crossings can still be reused. */
  prev: PlanState | null;
  steady: { has(id: string): boolean } | null;
  order: Map<string, number>;
  trunkOrder: string[];
}

const EMPTY_HOPS: Hop[] = [];

const STATE = new WeakMap<RoutePlan, PlanState>();

const eqV = (p: Vec, q: Vec) => p === q || (p.x === q.x && p.y === q.y);
const sameVia = (p: unknown, q: unknown) => p === q || (p !== undefined && q !== undefined && JSON.stringify(p) === JSON.stringify(q));
const sameBody = (p?: WireBody, q?: WireBody) => p === q || (!!p && !!q && p.x === q.x && p.y === q.y && p.w === q.w && p.h === q.h);
function sameReq(p: RouteReq, q: RouteReq) {
  return p === q || (p.id === q.id && p.src === q.src && eqV(p.a, q.a) && eqV(p.da, q.da) && eqV(p.b, q.b) && eqV(p.db, q.db) && sameVia(p.via, q.via) && sameBody(p.body, q.body));
}
const samePts = (p: readonly Vec[], q: readonly Vec[]) => p === q || (p.length === q.length && p.every((v, i) => v.x === q[i]!.x && v.y === q[i]!.y));

interface Trunk {
  src: string;
  reqs: RouteReq[];
  a: Vec;
  dir: number;
  x: number;
  lo: number;
  hi: number;
  y0: number;
  y1: number;
  memo?: TrunkMemo;
  nodeSpans?: TrunkMemo["nodeSpans"];
  nodeRows: number[];
}

export function planRoutes(reqs: RouteReq[], obstacles: readonly WireBody[] = [], prev?: RoutePlan | null, opts: { settle?: boolean; detourBudgetMs?: number } = {}): RoutePlan {
  const old = prev ? STATE.get(prev) : undefined;
  const routes = new Map<string, Vec[]>();
  const junctions: RoutePlan["junctions"] = [];
  const groups = new Map<string, RouteReq[]>();
  const bodies = new BodyIndex(obstacles);
  const reqMemo = new Map<string, ReqMemo>();

  // What moved since the previous plan: part bodies first.
  const bodyDirty = new Dirty(!old);
  const laneDirty = new Dirty(!old);
  if (old) diffObstacles(old.obstacles, obstacles, bodyDirty, laneDirty);

  /** Automatic routes that still cut through a part; they get a detour search at the end. */
  const blocked: RouteReq[] = [];
  const reuseSimple = (r: RouteReq, cat: Category) => {
    const m = old?.reqs.get(r.id);
    return m && m.cat === cat && sameReq(m.req, r) ? m : undefined;
  };
  for (const r of reqs) {
    // The same wire as last time: its kind of route (and a body or manual route) is known.
    const known = old?.reqs.get(r.id);
    if (known && sameReq(known.req, r)) {
      const cat = known.cat;
      if (cat === "single" || cat === "trunk") {
        const group = groups.get(r.src);
        if (group) group.push(r);
        else groups.set(r.src, [r]);
        continue;
      }
      if (cat === "body" || cat === "manual" || cat === "plain") {
        const hit = cat === "plain" && (bodyDirty.hits(boxOf(known.pts)) ? bodies.size > 0 && bodies.hits(known.pts) : known.blocked);
        routes.set(r.id, known.pts);
        reqMemo.set(r.id, hit === known.blocked ? known : { req: r, cat, pts: known.pts, blocked: hit });
        if (hit) blocked.push(r);
        continue;
      }
    }
    const via = r.via === undefined ? null : cleanVia(r.via);
    const manual = via && routeVia(r.a, r.da, r.b, r.db, via);
    if (r.body) {
      const m = reuseSimple(r, "body");
      const pts = m ? m.pts : manual && clearsWireBody(manual, r.body) ? manual : feedbackRoute(r.a, r.da, r.b, r.db, r.body);
      routes.set(r.id, pts);
      reqMemo.set(r.id, { req: r, cat: "body", pts, blocked: false });
    } else if (manual) {
      const m = reuseSimple(r, "manual");
      const pts = m ? m.pts : manual;
      routes.set(r.id, pts);
      reqMemo.set(r.id, { req: r, cat: "manual", pts, blocked: false });
    } else if (forward(r)) {
      const group = groups.get(r.src);
      if (group) group.push(r);
      else groups.set(r.src, [r]);
    } else {
      const m = reuseSimple(r, "plain");
      const pts = m ? m.pts : routeWire(r.a, r.da, r.b, r.db);
      const hit = m && !bodyDirty.hits(boxOf(pts)) ? m.blocked : bodies.size > 0 && bodies.hits(pts);
      routes.set(r.id, pts);
      reqMemo.set(r.id, { req: r, cat: "plain", pts, blocked: hit });
      if (hit) blocked.push(r);
    }
  }

  // One trunk per signal, in the column closest to the source that every branch can reach.
  const trunks: Trunk[] = [];
  for (const [src, list] of groups) {
    const a = list[0]!.a;
    const dir = list[0]!.da.x;
    if (list.length === 1 && same(list[0]!.b.y, a.y)) {
      const r = list[0]!;
      const m = reuseSimple(r, "single");
      const pts = m ? m.pts : [a, r.b];
      const hit = m && !bodyDirty.hits(boxOf(pts)) ? m.blocked : bodies.size > 0 && bodies.hits(pts);
      routes.set(r.id, pts);
      reqMemo.set(r.id, { req: r, cat: "single", pts, blocked: hit });
      if (hit) blocked.push(r);
      continue;
    }
    let near = list[0]!.b.x;
    let y0 = a.y,
      y1 = a.y;
    for (const r of list) {
      near = dir > 0 ? Math.min(near, r.b.x) : Math.max(near, r.b.x);
      if (r.b.y < y0) y0 = r.b.y;
      if (r.b.y > y1) y1 = r.b.y;
    }
    const lo = dir > 0 ? a.x + 1 : near + 1;
    const hi = dir > 0 ? near - 1 : a.x - 1;
    const x = Math.round((a.x + near) / 2);
    const m = old?.trunks.get(src);
    const memo = m && m.reqs.length === list.length && m.reqs.every((q, i) => sameReq(q, list[i]!)) ? m : undefined;
    trunks.push({ src, reqs: list, a, dir, x, lo, hi, y0, y1, memo,
      nodeRows: memo?.nodeRows ?? nodeRows({ a, reqs: list, y0, y1 }) });
  }

  // Incremental column choice is exact only when neither plan untangled lanes (that pass is global).
  const untangled = trunks.length <= SWAP_LIMIT;
  const inc = !!old && !untangled && !old.untangled;
  // Lanes: two signals never share a column where their spans overlap, and never run along the same
  // row (a trunk's stub and branches are horizontal runs too). Each trunk takes the overlap-free column
  // closest to its ideal spot; longer trunks choose first.
  trunks.sort((p, q) => q.y1 - q.y0 - (p.y1 - p.y0) || p.a.y - q.a.y);
  /** Trunks that kept their place in the choosing order: their changes only matter to later trunks. */
  let steadyTrunks: { has(key: string): boolean } = new Set<string>();
  if (inc) {
    if (trunks.length === old.trunkOrder.length && trunks.every((t, i) => t.src === old.trunkOrder[i])) {
      steadyTrunks = old.trunks;
    } else {
      const at = new Map(old.trunkOrder.map((src, i) => [src, i]));
      steadyTrunks = longestInOrder(trunks.map((t) => t.src), at);
      for (const [src, m] of old.trunks) if (!steadyTrunks.has(src)) laneDirty.add(m.foot);
    }
  }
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
    const row = (y: number, x0: number, x1: number) => {
      for (const s2 of rows.get(y) ?? []) if (x1 > s2.x0 + EPS && x0 < s2.x1 - EPS) n++;
    };
    row(t.a.y, Math.min(t.a.x, x), Math.max(t.a.x, x));
    for (const r of t.reqs) row(r.b.y, Math.min(x, r.b.x), Math.max(x, r.b.x));
    return n;
  };
  /** A trunk column that would run a wire through a part costs less than a shared lane, more than any detour. */
  const bodyCost = (t: Trunk, x: number) => {
    if (!bodies.size) return 0;
    let n = bodies.countH(t.a.y, Math.min(t.a.x, x), Math.max(t.a.x, x));
    for (const r of t.reqs) n += bodies.countH(r.b.y, Math.min(x, r.b.x), Math.max(x, r.b.x));
    n += bodies.countV(x, t.y0, t.y1);
    return n;
  };
  /** How many of `overlaps`' hits are the trunk meeting its own entries in the lane maps. */
  const countSelf = (t: Trunk, x: number) => {
    const own = runs(t, x);
    let n = 1;
    for (const h of own) for (const h2 of own) if (h.y === h2.y && h.x1 > h2.x0 + EPS && h.x0 < h2.x1 - EPS) n++;
    return n;
  };
  const footOf = (t: Trunk, x: number): Box => {
    let x0 = Math.min(t.a.x, x),
      x1 = Math.max(t.a.x, x);
    for (const r of t.reqs) {
      if (r.b.x < x0) x0 = r.b.x;
      if (r.b.x > x1) x1 = r.b.x;
    }
    return { x0, y0: t.y0, x1, y1: t.y1 };
  };
  /** Junctions of the trunks placed so far, by column, with the reach of their runs along the row. */
  const nodes = new Map<number, { y: number; x0: number; x1: number }[]>();
  /** The same junctions by row (their columns). */
  const nodeRowsAt = new Map<number, number[]>();
  const spans = (list: { y0: number; y1: number }[] | undefined, y: number) => !!list && list.some((c) => y > c.y0 + EPS && y < c.y1 - EPS);
  const covers = (list: { x0: number; x1: number }[] | undefined, x: number) => !!list && list.some((r) => x > r.x0 + EPS && x < r.x1 - EPS);
  /**
   * Crossings a grid step from a junction node, where the two would read alike: this trunk's nodes next
   * to another signal's run, or this trunk's runs next to a node placed earlier. Small: it only nudges.
   */
  const nearNodes = (t: Trunk, x: number) => {
    if (t.reqs.length > 32) return 0;
    let n = 0;
    const own = runs(t, x), mine = t.nodeRows;
    // Another signal's column one step beside this trunk, crossing one of its runs right at the bend
    // or node: no room for the crossing to read (or, in 3D, for its ramps).
    for (const h of own)
      for (const dx of [-1, 1])
        if (x + dx > h.x0 + EPS && x + dx < h.x1 - EPS && spans(cols.get(x + dx), h.y) && !mine.includes(h.y)) n++;
    for (const y of mine) {
      // Another signal's column one step to the side, crossing this node's own run on that side.
      for (const dx of [-1, 1]) if (own.some((h) => same(h.y, y) && x + dx > h.x0 + EPS && x + dx < h.x1 - EPS) && spans(cols.get(x + dx), y)) n++;
      // Another signal's row one step above or below, crossing this trunk's column there.
      for (const dy of [-1, 1]) if (y + dy > t.y0 + EPS && y + dy < t.y1 - EPS && covers(rows.get(y + dy), x)) n++;
    }
    // This trunk crossing a node placed earlier, one step from it.
    for (const dx of [-1, 1]) for (const j of nodes.get(x + dx) ?? []) if (j.y > t.y0 + EPS && j.y < t.y1 - EPS && x > j.x0 + EPS && x < j.x1 - EPS) n++;
    if (nodeRowsAt.size)
      for (const h of own)
        for (const dy of [-1, 1])
          for (const nx of nodeRowsAt.get(h.y + dy) ?? []) if (nx > h.x0 + EPS && nx < h.x1 - EPS && spans(cols.get(nx), h.y)) n++;
    return n;
  };
  // Facing pins bound every candidate column, so the footprint also bounds every lane query.
  for (const t of trunks) {
    const m = t.memo;
    let pick: number;
    if (inc && m && !laneDirty.hits(m.foot)) {
      pick = m.pick;
    } else {
      let n = 0;
      const candidates = inc && m ? laneDirty.alternatives(t, m) : undefined;
      let fast: ((column: number) => number) | null = null;
      pick = chooseRouteColumn(t.lo, t.hi, t.x, (column) => {
        // Scanning far for a free lane: count with sorted intervals instead of walking every run.
        if (!candidates && !fast && (++n > 3 || t.reqs.length > 8)) fast = columnCost(t, cols, rows, bodies);
        return fast ? fast(column) : overlaps(t, column) + bodyCost(t, column) * 0.4;
      }, (column) => nearNodes(t, column) * NEAR_NODE, candidates);
      if (inc && (!m || m.pick !== pick)) {
        // What later trunks see differently: only the lane entries that appeared or vanished.
        const before = old.trunks.get(t.src);
        if (before && steadyTrunks.has(t.src)) entryDiff(entries(before.reqs, before.reqs[0]!.a, before.pick), entries(t.reqs, t.a, pick), (b) => laneDirty.add(b));
        else laneDirty.add(footOf(t, pick));
      }
    }
    t.x = pick;
    if (t.nodeRows.length) {
      // Projecting each branch back onto each junction row is quadratic on
      // wide buses. Reuse the extents when neither pin positions nor lane moved.
      const previous = t.memo?.pick === pick ? t.memo : undefined;
      const spans = previous?.nodeSpans ?? t.nodeRows.map(y => {
        let x0 = pick, x1 = pick;
        if (same(t.a.y, y)) { x0 = Math.min(x0, t.a.x); x1 = Math.max(x1, t.a.x); }
        for (const { b } of t.reqs) if (same(b.y, y)) {
          x0 = Math.min(x0, b.x);
          x1 = Math.max(x1, b.x);
        }
        return { y, x0, x1 };
      });
      t.nodeSpans = spans;
      for (const span of spans) {
        add(nodes, pick, span);
        add(nodeRowsAt, span.y, pick);
      }
    }
    add(cols, pick, { y0: t.y0, y1: t.y1 });
    add(rows, t.a.y, { x0: Math.min(t.a.x, pick), x1: Math.max(t.a.x, pick) });
    for (const r of t.reqs) add(rows, r.b.y, { x0: Math.min(pick, r.b.x), x1: Math.max(pick, r.b.x) });
  }
  // Order neighbouring lanes so they nest instead of crossing (the top signal turns last when going down).
  // Keep the indexed sweep on large diagrams. A compact drawing can
  // also afford a local search around each candidate column.
  const fixed = reqs.length <= 180 && trunks.length <= 96
    ? fixedTracks(reqMemo, blocked) : null;
  if (untangled) untangle(trunks, (t, x) => overlaps(t, x) + bodyCost(t, x), cols, rows, runs, fixed);
  const trunkMemo = new Map<string, TrunkMemo>();
  for (const t of trunks) {
    const pick = t.x;
    const m = t.memo && t.memo.pick === pick ? t.memo : undefined;
    const foot = m ? m.foot : footOf(t, pick);
    const pts = m ? m.routes : t.reqs.map((r) => tidy([r.a, { x: pick, y: r.a.y }, { x: pick, y: r.b.y }, r.b]));
    // A trunk that had to share a column or row with another signal would look connected to it:
    // send it to the detour search, which keeps lanes apart.
    const isBlocked = inc && m && !laneDirty.hits(foot) ? m.blocked : bodyCost(t, pick) > 0 || overlaps(t, pick) > countSelf(t, pick)
      || (!!fixed && conflictsWithTrack(t, pick, runs(t, pick), fixed));
    const memo: TrunkMemo = m && m.blocked === isBlocked ? m :
      { reqs: t.reqs, nodeRows: t.nodeRows, nodeSpans: untangled ? undefined : t.nodeSpans, pick, foot, blocked: isBlocked, junctions: [], routes: pts };
    trunkMemo.set(t.src, memo);
    for (let i = 0; i < t.reqs.length; i++) {
      const r = t.reqs[i]!;
      routes.set(r.id, pts[i]!);
      reqMemo.set(r.id, memo === m ? old!.reqs.get(r.id)! : { req: r, cat: "trunk", pts: pts[i]!, blocked: isBlocked });
    }
    if (isBlocked) {
      blocked.push(...t.reqs);
      continue;
    }
    if (t.reqs.length < 2) continue;
    if (!m || m.blocked) memo.junctions = t.nodeRows.map((y) => ({ x: pick, y, wire: t.reqs[0]!.id }));
    junctions.push(...memo.junctions);
  }

  // Dragging a component usually preserves connectivity and drawing order.
  const srcOf = old && old.srcOf.size === reqs.length && reqs.every(r => old.srcOf.get(r.id) === r.src)
    ? old.srcOf : new Map(reqs.map(r => [r.id, r.src]));
  let sameOrder = old?.order.size === routes.size;
  if (old && sameOrder) {
    let i = 0;
    for (const id of routes.keys()) {
      if (old.order.get(id) !== i++) { sameOrder = false; break; }
    }
  }
  const order = sameOrder ? old!.order : new Map<string, number>();
  if (!sameOrder) for (const id of routes.keys()) order.set(id, order.size);
  // The segment index is updated in place; a second plan from the same predecessor builds its own.
  const index = old && old.index.owner === old ? old.index : new SegmentIndex();
  // Wires whose occupancy changed (moved, re-sourced, or now/no longer detoured) for the detour search.
  const redo = old && old.redo.size === blocked.length && blocked.every(r => old.redo.has(r.id))
    ? old.redo : new Set(blocked.map((r) => r.id));
  const routeDirty = new Dirty(!old);
  // Wires that kept their place in route order (the others change who owns a shared lane or crossing).
  const steady = !old ? null : sameOrder ? old.order : longestInOrder(routes.keys(), old.order);
  if (old) {
    for (const [id, pts] of routes) {
      const was = old.routes.get(id);
      if (sameOrder && index === old.index && was === pts && srcOf === old.srcOf && redo === old.redo) continue;
      const wasRedo = old.redo.has(id);
      const isRedo = redo.has(id);
      if (isRedo && wasRedo) continue;
      if (!was || isRedo !== wasRedo || old.srcOf.get(id) !== srcOf.get(id) || !steady!.has(id)) {
        if (was) routeDirty.add(boxOf(was));
        if (!isRedo) routeDirty.add(boxOf(pts));
      } else if (!samePts(was, pts)) coverageDiff(was, pts, false, (b) => routeDirty.add(b));
      // Detours need an up-to-date index of the non-detoured routes.
      if (!isRedo) index.set(id, pts, srcOf.get(id));
    }
    for (const [id, was] of old.routes) if (!routes.has(id)) {
      routeDirty.add(boxOf(was));
      index.delete(id);
    }
  } else for (const [id, pts] of routes) if (!redo.has(id)) index.set(id, pts, srcOf.get(id));

  const detours = new Map<string, DetourMemo>();
  if (blocked.length) {
    const detourDirty = new Dirty(!old);
    detourDirty.addAll(bodyDirty);
    detourDirty.addAll(routeDirty);
    detour(blocked, routes, junctions, bodies, srcOf, order, redo, index, old?.detours, detourDirty, detours, !!old, !!opts.settle, opts.detourBudgetMs);
  }

  // Final routes into the index. Crossings are only needed by some views: they are found on first use.
  for (const id of redo) {
    const pts = routes.get(id)!;
    if (old?.index !== index || srcOf !== old.srcOf || old.routes.get(id) !== pts) index.set(id, pts, srcOf.get(id));
  }
  const state: PlanState = { reqs: reqMemo, trunks: trunkMemo, untangled, detours, redo, obstacles, routes, srcOf, index, hops: null, hopList: null, prev: old ?? null, steady, order, trunkOrder: trunks.map((t) => t.src) };
  // Only a direct successor reuses crossings, so plans never hold on to a chain of predecessors.
  if (old) old.prev = null;
  index.owner = state;
  const marked = new Set(junctions.map((point) => `${point.x}:${point.y}:${srcOf.get(point.wire)}`));
  for (const point of manualJunctions(reqs, routes)) {
    const key = `${point.x}:${point.y}:${srcOf.get(point.wire)}`;
    if (!marked.has(key)) { junctions.push(point); marked.add(key); }
  }
  const plan = { routes, junctions } as RoutePlan;
  Object.defineProperty(plan, "hops", { enumerable: false, configurable: true, get: () => crossingsOf(state) });
  let pending = 0;
  for (const d of detours.values()) if (!d.attempted) pending++;
  Object.defineProperty(plan, "pending", { enumerable: false, value: pending });
  STATE.set(plan, state);
  return plan;
}

/** Candidate route IDs in grid coordinates. A successor can take ownership
 * of the segment index. Never return its wires for an older frame. */
export function nearbyRouteIds(plan: RoutePlan, box: Box): Set<string> | undefined {
  const state = STATE.get(plan);
  if (!state || state.index.owner !== state) return;
  const ids = new Set<string>();
  for (const segment of state.index.query(box)) ids.add(segment.id);
  return ids;
}

/** Regions where part bodies appeared, vanished or moved. */
function diffObstacles(before: readonly WireBody[], after: readonly WireBody[], dirty: Dirty, lanes: Dirty) {
  if (before === after) return;
  if (before.length === after.length) {
    for (let i = 0; i < after.length; i++) {
      const p = before[i]!, q = after[i]!;
      if (!sameBody(p, q)) {
        const was = bodyBox(p), now = bodyBox(q);
        dirty.add(was);
        dirty.add(now);
        if (was.y0 === now.y0 && was.y1 === now.y1) {
          for (const side of ["x0", "x1"] as const) {
            if (was[side] === now[side]) continue;
            lanes.add({ x0: Math.min(was[side], now[side]), x1: Math.max(was[side], now[side]),
              y0: was.y0, y1: was.y1, verticalEdge: true });
          }
        } else {
          lanes.add(was);
          lanes.add(now);
        }
      }
    }
    return;
  }
  const key = (b: WireBody) => `${b.x},${b.y},${b.w},${b.h}`;
  const count = new Map<string, number>();
  for (const b of before) count.set(key(b), (count.get(key(b)) ?? 0) + 1);
  for (const b of after) {
    const k = key(b);
    const n = count.get(k) ?? 0;
    if (n > 0) count.set(k, n - 1);
    else dirty.add(bodyBox(b));
  }
  for (const b of before) {
    const k = key(b);
    const n = count.get(k) ?? 0;
    if (n > 0) {
      count.set(k, n - 1);
      dirty.add(bodyBox(b));
    }
  }
  lanes.addAll(dirty);
}

/** Sorted interval ends for counting how many intervals a run overlaps, exactly as the direct tests do. */
class Intervals {
  /** Lower ends (+EPS) and upper ends (−EPS), sorted; `odd` holds intervals too thin to count this way. */
  private lo: number[] = [];
  private hi: number[] = [];
  private odd: { lo: number; hi: number }[] = [];
  /** Every interval as added, for sweeping all columns at once. */
  readonly pairs: number[] = [];
  add(lo: number, hi: number) {
    this.pairs.push(lo, hi);
    if (hi > lo) {
      this.lo.push(lo);
      this.hi.push(hi);
    } else this.odd.push({ lo, hi });
  }
  seal() {
    this.lo.sort((p, q) => p - q);
    this.hi.sort((p, q) => p - q);
    return this;
  }
  /** How many intervals satisfy x1 > lo && x0 < hi (x0 ≤ x1). */
  count(x0: number, x1: number) {
    let n = this.lo.length - atLeast(this.lo, x1) - atMost(this.hi, x0);
    for (const o of this.odd) if (x1 > o.lo && x0 < o.hi) n++;
    return n;
  }
}

/** How many sorted values are ≥ v. */
function atLeast(a: number[], v: number) {
  let lo = 0,
    hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid]! < v) lo = mid + 1;
    else hi = mid;
  }
  return a.length - lo;
}
/** How many sorted values are ≤ v. */
function atMost(a: number[], v: number) {
  let lo = 0,
    hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid]! <= v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** overlaps(t, x) + bodyCost(t, x) · 0.4 for any column x, from intervals collected once per trunk. */
function columnCost(t: Trunk, cols: Map<number, { y0: number; y1: number }[]>, rows: Map<number, { x0: number; x1: number }[]>, bodies: BodyIndex) {
  let qx0 = Math.min(t.lo, t.hi, t.a.x),
    qx1 = Math.max(t.lo, t.hi, t.a.x);
  for (const r of t.reqs) {
    if (r.b.x < qx0) qx0 = r.b.x;
    if (r.b.x > qx1) qx1 = r.b.x;
  }
  const lanes = new Map<number, Intervals>();
  const walls = new Map<number, Intervals>();
  const at = (y: number) => {
    let lane = lanes.get(y);
    if (!lane) {
      lane = new Intervals();
      for (const s2 of rows.get(y) ?? []) lane.add(s2.x0 + EPS, s2.x1 - EPS);
      lanes.set(y, lane.seal());
      walls.set(y, bodies.rowIntervals(y, qx0, qx1));
    }
    return { lane, wall: walls.get(y)! };
  };
  const ends = [t.a.x, ...t.reqs.map((r) => r.b.x)];
  const ys = [t.a.y, ...t.reqs.map((r) => r.b.y)];
  const runs = ys.map((y) => at(y));
  const column = bodies.columnIntervals(t.y0, t.y1, qx0, qx1);
  // A wide search over many branches: count every column in one sweep (same predicates, same sums).
  if (Number.isInteger(t.lo) && Number.isInteger(t.hi) && t.hi >= t.lo && (t.hi - t.lo + 1) * runs.length > SWEEP_WORK) {
    const sweep = sweepColumns(t.lo, t.hi, ends, runs.map((r) => r.lane), runs.map((r) => r.wall), bodies.size ? column : null);
    return (x: number) => {
      let n = 0;
      for (const s2 of cols.get(x) ?? []) if (!(t.y1 < s2.y0 || t.y0 > s2.y1)) n++;
      const k = x - t.lo;
      return n + sweep.lanes[k]! + sweep.walls[k]! * 0.4;
    };
  }
  return (x: number) => {
    let n = 0;
    for (const s2 of cols.get(x) ?? []) if (!(t.y1 < s2.y0 || t.y0 > s2.y1)) n++;
    let b = 0;
    for (let i = 0; i < runs.length; i++) {
      const x0 = Math.min(ends[i]!, x),
        x1 = Math.max(ends[i]!, x);
      n += runs[i]!.lane.count(x0, x1);
      b += runs[i]!.wall.count(x0, x1);
    }
    if (bodies.size) b += column.count(x, x);
    return n + b * 0.4;
  };
}

/** Above this many (column × run) checks, columnCost sweeps instead of counting column by column. */
const SWEEP_WORK = 6000;

/**
 * For every integer column c in [lo, hi]: how many lane intervals (and walls) the runs from each end to c
 * overlap, using exactly `Intervals.count`'s predicate (x1 > lo && x0 < hi with x0 = min(end, c),
 * x1 = max(end, c)), plus the walls a vertical run at c passes through.
 */
function sweepColumns(lo: number, hi: number, ends: number[], lanes: Intervals[], walls: Intervals[], column: Intervals | null) {
  const K = hi - lo + 1;
  const dl = new Int32Array(K + 1);
  const dw = new Int32Array(K + 1);
  /** First column index whose column value satisfies `ok`, scanning from a float estimate. */
  const first = (estimate: number, ok: (c: number) => boolean) => {
    let k = Math.max(0, Math.min(K, Math.floor(estimate) - 1));
    while (k > 0 && ok(lo + k - 1)) k--;
    while (k < K && !ok(lo + k)) k++;
    return k;
  };
  const range = (d: Int32Array, from: number, to: number) => {
    if (from < to) {
      d[from]!++;
      d[to]!--;
    }
  };
  const addRun = (d: Int32Array, e: number, pairs: number[]) => {
    // Columns at or right of the end: c ≥ e, counts pairs with e < H and c > L.
    const atOrAfter = first(e - lo, (c) => c >= e);
    for (let i = 0; i < pairs.length; i += 2) {
      const L = pairs[i]!, H = pairs[i + 1]!;
      if (e < H) range(d, Math.max(atOrAfter, first(L - lo, (c) => c > L)), K);
      // Columns left of the end: c < e, counts pairs with e > L and c < H.
      if (e > L) range(d, 0, Math.min(atOrAfter, first(H - lo, (c) => !(c < H))));
    }
  };
  ends.forEach((e, i) => {
    addRun(dl, e, lanes[i]!.pairs);
    addRun(dw, e, walls[i]!.pairs);
  });
  if (column)
    for (let i = 0; i < column.pairs.length; i += 2) {
      const L = column.pairs[i]!, H = column.pairs[i + 1]!;
      range(dw, first(L - lo, (c) => c > L), first(H - lo, (c) => !(c < H)));
    }
  const lanesAt = new Int32Array(K);
  const wallsAt = new Int32Array(K);
  let a = 0,
    b = 0;
  for (let k = 0; k < K; k++) {
    a += dl[k]!;
    b += dw[k]!;
    lanesAt[k] = a;
    wallsAt[k] = b;
  }
  return { lanes: lanesAt, walls: wallsAt };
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

interface FixedRun {
  src: string;
  horizontal: boolean;
  at: number;
  lo: number;
  hi: number;
}

function sharesTrack(a: FixedRun, b: FixedRun) {
  return (
    a.src !== b.src &&
    a.horizontal === b.horizontal &&
    same(a.at, b.at) &&
    a.lo < b.hi - EPS &&
    a.hi > b.lo + EPS
  );
}

// Reserve user-drawn routes first. When e.g. two adjacent mux controls
// turn onto the same row, send the second automatic path to the grid search.
function fixedTracks(requests: Map<string, ReqMemo>, blocked: RouteReq[]) {
  const fixed: FixedRun[] = [];
  const entries = [...requests.values()].filter((m) => !m.blocked);
  if (entries.reduce((n, m) => n + m.pts.length - 1, 0) > 420) return null;
  for (const cat of ["manual", "body", "single", "plain"]) {
    for (const m of entries) {
      if (m.cat !== cat) continue;
      const runs: FixedRun[] = [];
      const { pts, req } = m;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!,
          b = pts[i]!,
          horizontal = same(a.y, b.y);
        runs.push({
          src: req.src,
          horizontal,
          at: horizontal ? a.y : a.x,
          lo: horizontal ? Math.min(a.x, b.x) : Math.min(a.y, b.y),
          hi: horizontal ? Math.max(a.x, b.x) : Math.max(a.y, b.y),
        });
      }
      if (
        (cat === "single" || cat === "plain") &&
        runs.some((r) => fixed.some((f) => sharesTrack(r, f)))
      )
        blocked.push(req);
      else fixed.push(...runs);
    }
  }
  return fixed;
}

function conflictsWithTrack(t: Trunk, x: number, branches: ReturnType<Runs>, fixed: FixedRun[]) {
  return fixed.some(
    (f) =>
      f.src !== t.src &&
      (f.horizontal
        ? branches.some((h) => same(f.at, h.y) && h.x0 < f.hi - EPS && h.x1 > f.lo + EPS)
        : same(x, f.at) && t.y0 < f.hi - EPS && t.y1 > f.lo + EPS),
  );
}

/** Count visible intersections, including false T connections at bends.
 * A short detour in the column search can move the whole vertical run past
 * a fixed wire. Trading places with another trunk alone cannot do that. */
function laneScore(t: Trunk, x: number, horizontal: ReturnType<Runs>, fixed: FixedRun[]) {
  let cost = 0;
  const across = (a: number, lo: number, hi: number, b: number, start: number, end: number) => {
    if (a < lo - EPS || a > hi + EPS || b < start - EPS || b > end + EPS) return 0;
    const clearance = Math.min(a - lo, hi - a, b - start, end - b);
    // Leave enough room to distinguish a crossing from a junction, and
    // to draw both ramps of the 3D overpass before the next bend.
    return clearance < EPS ? 9 : clearance < 2 - EPS ? 4 : 1;
  };
  for (const run of fixed) {
    if (run.src === t.src) continue;
    if (run.horizontal) {
      cost += across(x, run.lo, run.hi, run.at, t.y0, t.y1);
      for (const h of horizontal)
        if (same(run.at, h.y) && h.x0 < run.hi - EPS && h.x1 > run.lo + EPS) cost += 100;
    } else {
      if (t.y0 < run.hi && t.y1 > run.lo) {
        if (same(x, run.at)) cost += 100;
        else if (Math.abs(x - run.at) < 2) cost += 0.16;
      }
      for (const h of horizontal) cost += across(run.at, h.x0, h.x1, h.y, run.lo, run.hi);
    }
  }
  return cost;
}

function untangle(
  trunks: Trunk[],
  cost: (t: Trunk, x: number) => number,
  cols: Map<number, { y0: number; y1: number }[]>,
  rows: Map<number, { x0: number; x1: number }[]>,
  runs: Runs,
  fixed: FixedRun[] | null,
) {
  const take = <T>(m: Map<number, T[]>, k: number, match: (v: T) => boolean) => {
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
  if (!fixed) return;
  // Compact diagrams can afford a local search over free columns. Preserve
  // obstacle and lane clearance first, then crossings, then visual spacing.
  const occupied = trunks.map((t) => runs(t, t.x));
  for (const [i, t] of trunks.entries()) {
    if (t.hi <= t.lo || !Number.isInteger(t.x) || t.reqs.length > 24) continue;
    place(t, t.x, false);
    const neighbours = fixed.slice();
    for (const [j, u] of trunks.entries()) {
      if (i === j || t.y1 < u.y0 || t.y0 > u.y1) continue;
      neighbours.push({ src: u.src, horizontal: false, at: u.x, lo: u.y0, hi: u.y1 });
      for (const h of occupied[j]!)
        neighbours.push({ src: u.src, horizontal: true, at: h.y, lo: h.x0, hi: h.x1 });
    }
    const original = t.x;
    let penalty = cost(t, original);
    const score = (x: number) =>
      laneScore(t, x, runs(t, x), neighbours) +
      Math.abs(x - original) * 0.02 +
      (Math.min(x - t.lo, t.hi - x) < 1 ? 0.22 : 0);
    let best = score(original);
    if (best > 0) {
      for (let dx = 1; dx <= 10; dx++)
        for (const x of [original - dx, original + dx]) {
          if (x < t.lo || x > t.hi) continue;
          const blocked = cost(t, x);
          if (blocked > penalty) continue;
          const value = score(x);
          if (blocked < penalty || value < best - EPS) {
            best = value;
            penalty = blocked;
            t.x = x;
          }
        }
    }
    occupied[i] = runs(t, t.x);
    place(t, t.x, true);
  }
}

/* ---------- Detours around parts: a small grid search with bend and lane costs ---------- */

/** Part interiors, bucketed so a segment only tests nearby parts. */
export class BodyIndex {
  private cells = new Map<number, number[]>();
  private stamp: Int32Array;
  private query = 0;
  private bx0: Float64Array;
  private by0: Float64Array;
  private bx1: Float64Array;
  private by1: Float64Array;
  readonly size: number;
  static readonly CELL = 8;
  constructor(readonly list: readonly WireBody[]) {
    const n = list.length;
    this.size = n;
    this.stamp = new Int32Array(n);
    this.bx0 = new Float64Array(n);
    this.by0 = new Float64Array(n);
    this.bx1 = new Float64Array(n);
    this.by1 = new Float64Array(n);
    const C = BodyIndex.CELL;
    for (let i = 0; i < n; i++) {
      const b = list[i]!;
      this.bx0[i] = b.x;
      this.by0[i] = b.y;
      this.bx1[i] = b.x + b.w;
      this.by1[i] = b.y + b.h;
      for (let cx = Math.floor(b.x / C); cx <= Math.floor((b.x + b.w) / C); cx++)
        for (let cy = Math.floor(b.y / C); cy <= Math.floor((b.y + b.h) / C); cy++) {
          const key = cellKey(cx, cy);
          const cell = this.cells.get(key);
          if (cell) cell.push(i);
          else this.cells.set(key, [i]);
        }
    }
  }
  /** Visit every body in the cells covering a box once. Stops when `fn` returns true. */
  private each(x0: number, y0: number, x1: number, y1: number, fn: (i: number) => boolean | void): boolean {
    const C = BodyIndex.CELL;
    const q = ++this.query;
    const cx1 = Math.floor(Math.max(x0, x1) / C), cy1 = Math.floor(Math.max(y0, y1) / C);
    for (let cx = Math.floor(Math.min(x0, x1) / C); cx <= cx1; cx++)
      for (let cy = Math.floor(Math.min(y0, y1) / C); cy <= cy1; cy++) {
        const cell = this.cells.get(cellKey(cx, cy));
        if (!cell) continue;
        for (const i of cell) {
          if (this.stamp[i] === q) continue;
          this.stamp[i] = q;
          if (fn(i)) return true;
        }
      }
    return false;
  }
  /** A horizontal run at y from x0 to x1 (x0 ≤ x1): parts whose interior it passes through. */
  countH(y: number, x0: number, x1: number) {
    if (!this.size) return 0;
    let n = 0;
    this.each(x0, y, x1, y, (i) => {
      if (y > this.by0[i]! + EPS && y < this.by1[i]! - EPS && x1 > this.bx0[i]! + EPS && x0 < this.bx1[i]! - EPS) n++;
    });
    return n;
  }
  /** A vertical run at x from y0 to y1 (y0 ≤ y1). */
  countV(x: number, y0: number, y1: number) {
    if (!this.size) return 0;
    let n = 0;
    this.each(x, y0, x, y1, (i) => {
      if (x > this.bx0[i]! + EPS && x < this.bx1[i]! - EPS && y1 > this.by0[i]! + EPS && y0 < this.by1[i]! - EPS) n++;
    });
    return n;
  }
  /** Bodies a horizontal run at y passes through, as x intervals (for any run between x0 and x1). */
  rowIntervals(y: number, x0: number, x1: number) {
    // Narrow ranges walk the cells; wide ones reuse the whole row (bodies outside the range never
    // overlap a run inside it, so the counts are the same).
    if ((x1 - x0) / BodyIndex.CELL > 24) return this.wholeRow(y);
    const out = new Intervals();
    if (this.size)
      this.each(x0, y, x1, y, (i) => {
        if (y > this.by0[i]! + EPS && y < this.by1[i]! - EPS) out.add(this.bx0[i]! + EPS, this.bx1[i]! - EPS);
      });
    return out.seal();
  }
  private rowsCache = new Map<number, Intervals>();
  private bands: Map<number, number[]> | null = null;
  /** Every body a horizontal line at y passes through, cached for this plan. */
  private wholeRow(y: number) {
    let hit = this.rowsCache.get(y);
    if (hit) return hit;
    if (!this.bands) {
      this.bands = new Map();
      const C = BodyIndex.CELL;
      for (let i = 0; i < this.size; i++)
        for (let cy = Math.floor(this.by0[i]! / C); cy <= Math.floor(this.by1[i]! / C); cy++) {
          const band = this.bands.get(cy);
          if (band) band.push(i);
          else this.bands.set(cy, [i]);
        }
    }
    hit = new Intervals();
    for (const i of this.bands.get(Math.floor(y / BodyIndex.CELL)) ?? []) if (y > this.by0[i]! + EPS && y < this.by1[i]! - EPS) hit.add(this.bx0[i]! + EPS, this.bx1[i]! - EPS);
    this.rowsCache.set(y, hit.seal());
    return hit;
  }
  /** Bodies a vertical run from y0 to y1 passes through, as x intervals (for any column between x0 and x1). */
  columnIntervals(y0: number, y1: number, x0: number, x1: number) {
    const out = new Intervals();
    if (this.size)
      this.each(x0, y0, x1, y1, (i) => {
        if (y1 > this.by0[i]! + EPS && y0 < this.by1[i]! - EPS) out.add(this.bx0[i]! + EPS, this.bx1[i]! - EPS);
      });
    return out.seal();
  }
  /** Parts whose interior an orthogonal segment passes through (touching an edge or a pin is fine). */
  count(a: Vec, b: Vec) {
    if (!this.size) return 0;
    if (a.x === b.x) return this.countV(a.x, Math.min(a.y, b.y), Math.max(a.y, b.y));
    if (a.y === b.y) return this.countH(a.y, Math.min(a.x, b.x), Math.max(a.x, b.x));
    // A diagonal is never clear of any nearby body.
    let n = 0;
    this.each(a.x, a.y, b.x, b.y, () => {
      n++;
    });
    return n;
  }
  hits(points: readonly Vec[]) {
    for (let i = 1; i < points.length; i++) if (this.count(points[i - 1]!, points[i]!)) return true;
    return false;
  }
  /** Keep a half-cell gap along automatic bypasses, including their corners. */
  blocksBypass(a: Vec, b: Vec) {
    const x0 = Math.min(a.x, b.x) - 0.5,
      x1 = Math.max(a.x, b.x) + 0.5;
    const y0 = Math.min(a.y, b.y) - 0.5,
      y1 = Math.max(a.y, b.y) + 0.5;
    return this.each(
      x0,
      y0,
      x1,
      y1,
      (i) => x0 < this.bx1[i]! && x1 > this.bx0[i]! && y0 < this.by1[i]! && y1 > this.by0[i]!,
    );
  }
  /** Inside a part grown by `pad` on every side. */
  inside(x: number, y: number, pad: number) {
    if (!this.size) return false;
    return this.each(x - pad, y - pad, x + pad, y + pad, (i) => x > this.bx0[i]! - pad + EPS && x < this.bx1[i]! + pad - EPS && y > this.by0[i]! - pad + EPS && y < this.by1[i]! + pad - EPS);
  }
}

const DETOUR_NODES = 24000;
const BEND = 2.5;
/** Two signals on one line look like one wire: far worse than any detour. */
const SHARED_LANE = 14;
/** Turning on another signal's wire reads as a T into it (a connection that is not there). */
const TOUCH = 6;
const CROSSING = 0.6;
const REUSE = 0.15;

/** Occupancy is tracked in half-grid edges: pins sit on half-grid points, so whole-grid edges miss short overlaps. */
const STEP = 0.5;

function rasterize(points: readonly Vec[], visit: (x: number, y: number, horizontal: boolean) => void, clip?: Box) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    if (same(a.y, b.y)) {
      let lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
      if (clip) {
        if (a.y < clip.y0 || a.y > clip.y1) continue;
        lo = Math.max(lo, clip.x0);
        hi = Math.min(hi, clip.x1);
      }
      for (let x = Math.ceil((lo - EPS) / STEP) * STEP; x + STEP <= hi + EPS; x += STEP) visit(x, a.y, true);
    } else if (same(a.x, b.x)) {
      let lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
      if (clip) {
        if (a.x < clip.x0 || a.x > clip.x1) continue;
        lo = Math.max(lo, clip.y0);
        hi = Math.min(hi, clip.y1);
      }
      for (let y = Math.ceil((lo - EPS) / STEP) * STEP; y + STEP <= hi + EPS; y += STEP) visit(a.x, y, false);
    }
  }
}

/**
 * Unit-edge occupancy of finished routes: which signal runs along each grid edge. Filled lazily, one
 * cell at a time, by `fill(box)` (which must set every edge in the box exactly as a full fill would).
 */
class Lanes {
  private m = new Map<number, string>();
  private far = new Map<string, string>();
  private filled = new Set<number>();
  private static CELL = 16;
  constructor(private fill?: (box: Box, lanes: Lanes) => void) {}
  private ensure(x: number, y: number) {
    if (!this.fill) return;
    const C = Lanes.CELL;
    const cx = Math.floor(x / C), cy = Math.floor(y / C);
    const k = cellKey(cx, cy);
    if (this.filled.has(k)) return;
    this.filled.add(k);
    this.fill({ x0: cx * C - 1, y0: cy * C - 1, x1: (cx + 1) * C + 1, y1: (cy + 1) * C + 1 }, this);
  }
  private static key(x: number, y: number, horizontal: boolean) {
    const xi = Math.round(x * 100), yi = Math.round(y * 100);
    if (Math.abs(xi) >= 2 ** 24 || Math.abs(yi) >= 2 ** 24) return null;
    return ((xi + 2 ** 24) * 2 ** 25 + (yi + 2 ** 24)) * 2 + (horizontal ? 1 : 0);
  }
  get(x: number, y: number, horizontal: boolean) {
    this.ensure(x, y);
    const k = Lanes.key(x, y, horizontal);
    return k === null ? this.far.get(`${Math.round(x * 100)},${Math.round(y * 100)},${horizontal}`) : this.m.get(k);
  }
  set(x: number, y: number, horizontal: boolean, src: string) {
    const k = Lanes.key(x, y, horizontal);
    if (k === null) this.far.set(`${Math.round(x * 100)},${Math.round(y * 100)},${horizontal}`, src);
    else this.m.set(k, src);
  }
}

/** The other signal (if any) already running along a straight piece, and whether this signal already owns all of it. */
function laneUse(lanes: Lanes, src: string, x0: number, y0: number, x1: number, y1: number) {
  let other: string | undefined;
  let mine = true;
  rasterize([{ x: x0, y: y0 }, { x: x1, y: y1 }], (x, y, h) => {
    const owner = lanes.get(x, y, h);
    if (owner !== src) mine = false;
    if (owner && owner !== src) other = owner;
  });
  return { other, mine };
}

/** Whether another signal's wire passes through a grid point (in either direction). */
function touches(lanes: Lanes, src: string, x: number, y: number) {
  for (const [ex, ey, h] of [[x, y, true], [x - STEP, y, true], [x, y, false], [x, y - STEP, false]] as const) {
    const owner = lanes.get(ex, ey, h);
    if (owner && owner !== src) return true;
  }
  return false;
}

function sharesLane(points: Vec[], src: string, lanes: Lanes) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!,
      b = points[i]!;
    if (laneUse(lanes, src, a.x, a.y, b.x, b.y).other) return true;
  }
  return false;
}

// Pins facing away from one another need at least four bends. Look for one
// clear rail around the bank before a local grid search can zigzag through it.
// Work in the pins' frame so the same rule covers rotated and mirrored chips.
function returnRoute(
  r: RouteReq,
  bodies: BodyIndex,
  lanes: Lanes,
  seen: Box,
  deadline: number,
): Vec[] | null | undefined {
  const { a, b, da, db, src } = r;
  if (da.x !== -db.x || da.y !== -db.y || (b.x - a.x) * da.x + (b.y - a.y) * da.y > 0) return null;
  const horizontal = da.y === 0;
  const u = (p: Vec) => (horizontal ? p.x : p.y);
  const v = (p: Vec) => (horizontal ? p.y : p.x);
  const xy = (x: number, y: number) => (horizontal ? { x, y } : { x: y, y: x });
  // Bound work on very large designs. The ordinary search handles the rest.
  if (![a.x, a.y, b.x, b.y].every((x) => Number.isInteger(x / STEP))) return null;
  if (Math.abs(u(a) - u(b)) > 256 || Math.abs(v(a) - v(b)) > 48) return null;
  const min = Math.min(v(a), v(b)),
    max = Math.max(v(a), v(b));
  const radius = 24,
    escape = 6;
  const box = boxOf([a, b]);
  seen.x0 = box.x0 - (horizontal ? escape : radius);
  seen.x1 = box.x1 + (horizontal ? escape : radius);
  seen.y0 = box.y0 - (horizontal ? radius : escape);
  seen.y1 = box.y1 + (horizontal ? radius : escape);
  const clear = (p: Vec, q: Vec) => !bodies.blocksBypass(p, q);
  function cost(p: Vec, q: Vec) {
    let score = 0;
    rasterize([p, q], (x, y, h) => {
      const owner = lanes.get(x, y, h);
      if (owner && owner !== src) score = Infinity;
      score += owner === src ? STEP * REUSE : STEP;
      const cross = lanes.get(x, y, !h);
      if (cross && cross !== src) score += CROSSING;
    });
    return score;
  }
  // The central run is shared by every candidate at this height. Optimize
  // the two end turns independently, avoiding a quadratic search over exits.
  function exit(pin: Vec, dir: Vec, level: number) {
    let best: { stub: Vec; turn: Vec; score: number } | undefined;
    for (let d = 1; d <= escape; d++) {
      const x = u(pin) + d * u(dir);
      const stub = xy(x, v(pin)),
        turn = xy(x, level);
      if (bodies.count(pin, stub)) break;
      if (!clear(stub, turn) || !clear(turn, xy(u(pin), level))) continue;
      if (touches(lanes, src, stub.x, stub.y) || touches(lanes, src, turn.x, turn.y)) continue;
      const score = cost(pin, stub) + cost(stub, turn) + cost(turn, xy(u(pin), level));
      if (score < (best?.score ?? Infinity)) best = { stub, turn, score };
    }
    return best;
  }
  let best = Infinity,
    points: Vec[] | null = null;
  function consider(level: number) {
    const p = xy(u(a), level),
      q = xy(u(b), level);
    if (!clear(p, q)) return;
    const middle = cost(p, q);
    if (middle >= best) return;
    const first = exit(a, da, level);
    if (!first) return;
    const last = exit(b, db, level);
    if (!last) return;
    const total = middle + first.score + last.score;
    if (total < best) {
      best = total;
      points = [a, first.stub, first.turn, last.turn, last.stub, b];
    }
  }
  // Start between the pins. Once a free track is found, check two
  // neighboring rows for a cleaner crossing or shared trunk.
  for (let level = Math.ceil(min + 1); level <= max - 1; level++) consider(level);
  let limit = points ? 2 : radius;
  for (let d = 1; d <= limit; d++) {
    if (Number.isFinite(deadline) && performance.now() > deadline) return undefined;
    consider(min - d);
    consider(max + d);
    if (points) limit = Math.min(limit, d + 2);
  }
  return points;
}

function detour(
  blocked: RouteReq[],
  routes: Map<string, Vec[]>,
  junctions: RoutePlan["junctions"],
  bodies: BodyIndex,
  srcOf: Map<string, string>,
  order: Map<string, number>,
  redo: Set<string>,
  index: SegmentIndex,
  before: Map<string, DetourMemo> | undefined,
  dirty: Dirty,
  out: Map<string, DetourMemo>,
  incremental: boolean,
  settle = false,
  limit = planTuning.detourBudgetMs,
) {
  let spent = 0;
  let searches = 0;
  // A re-plan during a drag gets a frame's share; a plan from scratch gets the whole budget.
  const budget = incremental && !settle ? Math.min(limit, planTuning.dragDetourBudgetMs) : limit;
  // Earlier detours in this plan occupy lanes too, in the order they were found.
  const found: { id: string; pts: Vec[]; box: Box }[] = [];
  /** Occupancy near one search: routes not being detoured (in route order), then earlier detours. */
  const lanesIn = () => new Lanes((w, lanes) => {
    const segs = index.query(w).filter((s) => !redo.has(s.id));
    for (const s of segs) s.order = order.get(s.id)!;
    segs.sort((p, q) => p.order - q.order || p.k - q.k);
    for (const s of segs) {
      const src = s.src ?? s.id;
      rasterize([s.a, s.b], (x, y, h) => lanes.set(x, y, h, src), w);
    }
    for (const f of found) {
      if (!meets(f.box, w)) continue;
      const src = srcOf.get(f.id) ?? f.id;
      rasterize(f.pts, (x, y, h) => lanes.set(x, y, h, src), w);
    }
  });
  // Longer connections first: they have the fewest good options.
  const sorted = [...blocked].sort((p, q) => Math.abs(q.b.x - q.a.x) + Math.abs(q.b.y - q.a.y) - (Math.abs(p.b.x - p.a.x) + Math.abs(p.b.y - p.a.y)));
  const done = new Map<string, { id: string; pts: Vec[] }[]>();
  /** Sources whose earlier branches changed in this plan: their later junctions are recomputed. */
  const shaken = new Set<string>();
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  let stopped = false;
  for (const r of sorted) {
    const m = before?.get(r.id);
    const known = m && sameReq(m.req, r) ? m : undefined;
    let memo: DetourMemo;
    // A search left undone by an earlier plan's budget is retried whenever there is budget left:
    // an undone detour leaves two signals on one line, which reads as a connection.
    if (incremental && known && known.attempted && !dirty.hits(known.window!)) memo = known;
    else if (incremental && known && !known.attempted && (stopped || spent > budget || searches >= planTuning.detourMaxSearches)) memo = known;
    else if (stopped || spent > budget || searches >= planTuning.detourMaxSearches) {
      stopped = true;
      memo = { req: r, attempted: false, found: null, window: null, junction: null, siblings: [] };
    } else {
      const t0 = now();
      searches++;
      // The result depends only on what the search looked at: remember that region, not the whole window.
      const window: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      const lanes = lanesIn();
      const deadline = t0 + Math.max(0, budget - spent);
      let pts: Vec[] | null | undefined = returnRoute(r, bodies, lanes, window, deadline);
      if (pts === null) pts = search(r, bodies, lanes, 5, window, deadline);
      // The closest corridor can be occupied. Widen the search before
      // accepting a shared track. Retry unfinished searches when idle.
      if (pts === null || (pts && sharesLane(pts, r.src, lanes))) {
        const wider = search(r, bodies, lanes, 12, window, deadline);
        if (wider === undefined || !pts || (wider && !sharesLane(wider, r.src, lanes))) pts = wider;
      }
      window.x0 -= 1;
      window.y0 -= 1;
      window.x1 += 1;
      window.y1 += 1;
      spent += now() - t0;
      const result = m?.found && pts && samePts(m.found, pts) ? m.found : (pts ?? null);
      // Out of time mid-search: the wire keeps its plain route, like a search that never started.
      memo = pts === undefined ? { req: r, attempted: false, found: null, window: null, junction: null, siblings: [] } : { req: r, attempted: true, found: result, window, junction: null, siblings: [] };
    }
    // Occupancy changed for later searches: a different result, or the same route from a changed wire
    // (which may now sit at another place in the search order).
    if (incremental && (!known || (m?.found ?? null) !== memo.found) && (m?.found || memo.found)) {
      if (m?.found) dirty.add(boxOf(m.found));
      if (memo.found) dirty.add(boxOf(memo.found));
      shaken.add(r.src);
    }
    out.set(r.id, memo);
    const pts = memo.found;
    if (!pts) continue;
    // Branches of one signal share their first steps: mark where this one leaves the others.
    const siblings = done.get(r.src);
    if (siblings) {
      const ids = siblings.map((s) => s.id);
      const reuse = memo === known && !shaken.has(r.src) && known.siblings.length === ids.length && known.siblings.every((id, i) => id === ids[i]);
      let split = reuse ? known.junction : null;
      if (!reuse) {
        const shared = new Set<number | string>();
        for (const sibling of siblings) rasterize(sibling.pts, (x, y, h) => shared.add(edgeId(x, y, h)));
        split = divergence(pts, shared);
      }
      if (memo !== known || !reuse) memo = { ...memo, junction: split, siblings: ids };
      out.set(r.id, memo);
      if (split) junctions.push({ x: split.x, y: split.y, wire: r.id });
      siblings.push({ id: r.id, pts });
    } else {
      if (memo.siblings.length || memo.junction) memo = { ...memo, junction: null, siblings: [] };
      out.set(r.id, memo);
      done.set(r.src, [{ id: r.id, pts }]);
    }
    routes.set(r.id, pts);
    found.push({ id: r.id, pts, box: boxOf(pts) });
  }
}

const edgeId = (x: number, y: number, horizontal: boolean) => `${Math.round(x * 100)},${Math.round(y * 100)},${horizontal ? "h" : "v"}`;

/** Walking from the driver, the first point where a route leaves edges it shares with its siblings. */
function divergence(points: readonly Vec[], shared: Set<number | string>): Vec | null {
  let sharing = false;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    const horizontal = same(a.y, b.y);
    const length = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
    for (let t = 0; t + STEP <= length + EPS; t += STEP) {
      const x = a.x + sx * t, y = a.y + sy * t;
      const k = edgeId(Math.min(x, x + sx * STEP), Math.min(y, y + sy * STEP), horizontal);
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

/**
 * The open set of the search. Equivalent to scanning an array for the first node with the lowest f and
 * replacing it with the last node, but without the scan: nodes are bucketed by f, each bucket keeps its
 * array positions sorted, and a heap orders the distinct f values.
 */
class OpenSet {
  private nodes: Node[] = [];
  private buckets = new Map<number, number[]>();
  private heap: number[] = [];
  get size() {
    return this.nodes.length;
  }
  push(n: Node) {
    const at = this.nodes.length;
    this.nodes.push(n);
    const b = this.buckets.get(n.f);
    if (b) b.push(at);
    else {
      this.buckets.set(n.f, [at]);
      this.heapPush(n.f);
    }
  }
  pop(): Node {
    let f = this.heap[0]!;
    while (!this.buckets.has(f)) {
      this.heapPop();
      f = this.heap[0]!;
    }
    const bucket = this.buckets.get(f)!;
    const k = bucket.shift()!;
    if (!bucket.length) this.buckets.delete(f);
    const cur = this.nodes[k]!;
    const last = this.nodes.length - 1;
    if (k !== last) {
      const moved = this.nodes[last]!;
      this.nodes[k] = moved;
      const mb = this.buckets.get(moved.f)!;
      mb.pop(); // the last array position is the largest in its bucket
      let lo = 0,
        hi = mb.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (mb[mid]! < k) lo = mid + 1;
        else hi = mid;
      }
      mb.splice(lo, 0, k);
    }
    this.nodes.pop();
    return cur;
  }
  private heapPush(v: number) {
    const h = this.heap;
    h.push(v);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p]! <= v) break;
      h[i] = h[p]!;
      i = p;
    }
    h[i] = v;
  }
  private heapPop() {
    const h = this.heap;
    const last = h.pop()!;
    if (!h.length) return;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      if (l >= h.length) break;
      const r = l + 1;
      const c = r < h.length && h[r]! < h[l]! ? r : l;
      if (h[c]! >= last) break;
      h[i] = h[c]!;
      i = c;
    }
    h[i] = last;
  }
}

/** A* over the grid lines near the two pins, avoiding part interiors. */
/** A* search; null when no route exists, undefined when it ran past the deadline. */
function search(r: RouteReq, bodies: BodyIndex, lanes: Lanes, margin: number, seen: Box, deadline = Infinity): Vec[] | null | undefined {
  const s = { x: r.a.x + r.da.x, y: r.a.y + r.da.y };
  const e = { x: r.b.x + r.db.x, y: r.b.y + r.db.y };
  const xs = new Set<number>([s.x, e.x]);
  const ys = new Set<number>([s.y, e.y]);
  for (let x = Math.floor(Math.min(s.x, e.x)) - margin; x <= Math.ceil(Math.max(s.x, e.x)) + margin; x++) xs.add(x);
  for (let y = Math.floor(Math.min(s.y, e.y)) - margin; y <= Math.ceil(Math.max(s.y, e.y)) + margin; y++) ys.add(y);
  const X = [...xs].sort((p, q) => p - q);
  const Y = [...ys].sort((p, q) => p - q);
  const si = X.indexOf(s.x), sj = Y.indexOf(s.y), ei = X.indexOf(e.x), ej = Y.indexOf(e.y);
  // Whether a grid point is clear of every part: 0 unknown, 1 free, 2 inside.
  const clear = new Uint8Array(X.length * Y.length);
  const free = (i: number, j: number) => {
    const x = X[i]!, y = Y[j]!;
    if (x < seen.x0) seen.x0 = x;
    if (x > seen.x1) seen.x1 = x;
    if (y < seen.y0) seen.y0 = y;
    if (y > seen.y1) seen.y1 = y;
    const k = i * Y.length + j;
    if (!clear[k]) clear[k] = bodies.inside(X[i]!, Y[j]!, 0.5) ? 2 : 1;
    return clear[k] === 1;
  };
  if (!free(si, sj) || !free(ei, ej)) return null;
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
  const endDir = DIRS.findIndex(([dx, dy]) => dx === -r.db.x && dy === -r.db.y);
  const startDir = DIRS.findIndex(([dx, dy]) => dx === r.da.x && dy === r.da.y);
  const h = (i: number, j: number) => Math.abs(X[i]! - e.x) + Math.abs(Y[j]! - e.y);
  const best = new Map<number, number>();
  const key = (i: number, j: number, d: number) => (i * Y.length + j) * 5 + d;
  const open = new OpenSet();
  open.push({ i: si, j: sj, d: startDir, g: 0, f: h(si, sj), prev: null });
  let pops = 0;
  while (open.size) {
    const cur = open.pop();
    if (++pops > DETOUR_NODES) return null;
    if ((pops & 255) === 0 && Number.isFinite(deadline) && performance.now() > deadline) return undefined;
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
      const across = lanes.get(x1, y1, !horizontal) ?? lanes.get(x1 - (horizontal ? 0 : STEP), y1 - (horizontal ? STEP : 0), !horizontal);
      let g = cur.g + (lane.mine ? length * REUSE : length) + (lane.other ? SHARED_LANE * length : 0) + (across && across !== r.src ? CROSSING : 0);
      if (cur.d >= 0 && d !== cur.d) {
        g += BEND;
        if (touches(lanes, r.src, x0, y0)) g += TOUCH;
      }
      if (i === ei && j === ej && d !== endDir) g += BEND * 2;
      const id = key(i, j, d);
      if ((best.get(id) ?? Infinity) <= g) continue;
      best.set(id, g);
      open.push({ i, j, d, g, f: g + h(i, j), prev: cur });
    }
  }
  return null;
}

/* ---------- Route segments, bucketed (occupancy for detours, crossings for hops) ---------- */

interface Seg {
  id: string;
  /** Segment index within its route. */
  k: number;
  a: Vec;
  b: Vec;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Vertical: x = a.x; horizontal: y = a.y (the same convention as findHops). */
  vertical: boolean;
  horizontal: boolean;
  /** The signal it carries. */
  src: string | undefined;
  stamp: number;
  /** Scratch: the wire's position in route order while sorting crossings. */
  order: number;
}

class SegmentIndex {
  /** The plan whose final routes this index holds. */
  owner: PlanState | null = null;
  // Sets: removing a wire from a busy cell stays cheap. Callers sort what they read.
  private cells = new Map<number, Set<Seg>>();
  /** Vertical segments only (crossings). */
  private vcells = new Map<number, Set<Seg>>();
  private byId = new Map<string, { pts: readonly Vec[]; src: string | undefined; segs: Seg[]; keys: number[] }>();
  private q = 0;
  private static CELL = 16;
  set(id: string, pts: readonly Vec[], src: string | undefined) {
    const had = this.byId.get(id);
    if (had && had.pts === pts && had.src === src) return;
    if (had) this.delete(id);
    const segs: Seg[] = [];
    const keys: number[] = [];
    const C = SegmentIndex.CELL;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1]!, b = pts[k]!;
      const s: Seg = {
        id,
        k: k - 1,
        a,
        b,
        x0: Math.min(a.x, b.x),
        y0: Math.min(a.y, b.y),
        x1: Math.max(a.x, b.x),
        y1: Math.max(a.y, b.y),
        vertical: same(a.x, b.x) && !same(a.y, b.y),
        horizontal: same(a.y, b.y) && !same(a.x, b.x),
        src,
        stamp: 0,
        order: 0,
      };
      segs.push(s);
      for (let cx = Math.floor(s.x0 / C); cx <= Math.floor(s.x1 / C); cx++)
        for (let cy = Math.floor(s.y0 / C); cy <= Math.floor(s.y1 / C); cy++) {
          const key = cellKey(cx, cy);
          const cell = this.cells.get(key);
          if (cell) cell.add(s);
          else this.cells.set(key, new Set([s]));
          keys.push(key);
          if (s.vertical) {
            const v = this.vcells.get(key);
            if (v) v.add(s);
            else this.vcells.set(key, new Set([s]));
          }
        }
    }
    this.byId.set(id, { pts, src, segs, keys });
  }
  delete(id: string) {
    const had = this.byId.get(id);
    if (!had) return;
    for (const key of had.keys)
      for (const cells of [this.cells, this.vcells]) {
        const cell = cells.get(key);
        if (!cell) continue;
        for (const s of had.segs) cell.delete(s);
        if (!cell.size) cells.delete(key);
      }
    this.byId.delete(id);
  }
  /** Vertical segments strictly crossing a horizontal run at y between x0 and x1 (exclusive of ends). */
  crossing(y: number, x0: number, x1: number, src: string | undefined): Seg[] {
    const C = SegmentIndex.CELL;
    const q = ++this.q;
    const out: Seg[] = [];
    const cy = Math.floor(y / C);
    for (let cx = Math.floor(x0 / C); cx <= Math.floor(x1 / C); cx++) {
      const cell = this.vcells.get(cellKey(cx, cy));
      if (!cell) continue;
      for (const s of cell) {
        if (s.stamp === q) continue;
        s.stamp = q;
        if (s.a.x > x0 + EPS && s.a.x < x1 - EPS && y > s.y0 + EPS && y < s.y1 - EPS && s.src !== src) out.push(s);
      }
    }
    return out;
  }
  /** Segments whose bounding box meets the box (each once). */
  query(w: Box): Seg[] {
    const C = SegmentIndex.CELL;
    const q = ++this.q;
    const out: Seg[] = [];
    for (let cx = Math.floor(w.x0 / C); cx <= Math.floor(w.x1 / C); cx++)
      for (let cy = Math.floor(w.y0 / C); cy <= Math.floor(w.y1 / C); cy++) {
        const cell = this.cells.get(cellKey(cx, cy));
        if (!cell) continue;
        for (const s of cell) {
          if (s.stamp === q) continue;
          s.stamp = q;
          if (s.x0 <= w.x1 && s.x1 >= w.x0 && s.y0 <= w.y1 && s.y1 >= w.y0) out.push(s);
        }
      }
    return out;
  }
}

/** Crossings of one wire's horizontal runs over other signals' vertical runs, in findHops order. */
function hopsOver(id: string, pts: readonly Vec[], src: string | undefined, order: Map<string, number>, index: SegmentIndex): Hop[] {
  let hops: Hop[] | null = null;
  let flats = 0;
  for (let i = 1; i < pts.length; i++) if (same(pts[i - 1]!.y, pts[i]!.y) && !same(pts[i - 1]!.x, pts[i]!.x)) flats++;
  // Two runs of one wire along the same row could meet the same crossing twice.
  const seen = flats > 1 ? new Map<number, Set<number>>() : null;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1]!;
    const q = pts[i]!;
    if (!(same(p.y, q.y) && !same(p.x, q.x))) continue;
    const y = p.y;
    const under = index.crossing(y, Math.min(p.x, q.x), Math.max(p.x, q.x), src);
    if (!under.length) continue;
    if (under.length > 1) {
      for (const v of under) v.order = order.get(v.id)!;
      under.sort((u, v) => u.a.x - v.a.x || u.order - v.order || u.k - v.k);
    }
    let row: Set<number> | undefined;
    if (seen) {
      row = seen.get(y);
      if (!row) seen.set(y, (row = new Set()));
    }
    let last = NaN;
    for (const v of under) {
      // Every drawn branch must lift. Deduplicating only by position leaves a coincident branch
      // flat across the crossing and makes the jump look connected again.
      const x = v.a.x;
      if (x === last) continue;
      last = x;
      if (row) {
        if (row.has(x)) continue;
        row.add(x);
      }
      (hops ??= []).push({ x, y, over: id, under: v.id });
    }
  }
  return hops ?? EMPTY_HOPS;
}

function crossingsOf(state: PlanState): Hop[] {
  if (state.hopList) return state.hopList;
  let index = state.index;
  if (index.owner !== state) {
    index = new SegmentIndex();
    for (const [id, pts] of state.routes) index.set(id, pts, state.srcOf.get(id));
  }
  const base = state.prev?.hops ? state.prev : undefined;
  const { list, byWire } = hopsFor(state.routes, state.srcOf, state.order, index, base, base ? state.steady : null);
  state.hops = byWire;
  state.hopList = list;
  state.prev = null;
  return list;
}

function hopsFor(routes: Map<string, Vec[]>, srcOf: Map<string, string>, order: Map<string, number>, index: SegmentIndex, old: PlanState | undefined, kept: PlanState["steady"]) {
  const byWire = new Map<string, Hop[]>();
  // Wires whose vertical runs (or signal, or order among wires) changed: horizontals near them recount.
  let stale: Set<string> | null = null;
  if (old) {
    stale = new Set<string>();
    const dirty = new Dirty();
    const verticals = (pts: readonly Vec[]) => {
      for (let i = 1; i < pts.length; i++) if (same(pts[i - 1]!.x, pts[i]!.x)) dirty.add(boxOf([pts[i - 1]!, pts[i]!]));
    };
    // A wire that moved relative to the others in route order changes which crossing is "first".
    for (const [id, pts] of routes) {
      const was = old.routes.get(id);
      if (!was || !kept!.has(id) || old.srcOf.get(id) !== srcOf.get(id)) {
        stale.add(id);
        if (was) verticals(was);
        verticals(pts);
      } else if (!samePts(was, pts)) {
        stale.add(id);
        // Only rows where the wire's vertical runs appear or vanish can gain or lose a crossing.
        coverageDiff(was, pts, true, (b) => dirty.add(b));
      }
    }
    for (const [id, was] of old.routes) if (!routes.has(id)) verticals(was);
    if (dirty.size)
      for (const [id, pts] of routes) {
        if (stale.has(id)) continue;
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i - 1]!, q = pts[i]!;
          if (same(p.y, q.y) && dirty.hits(boxOf([p, q]))) {
            stale.add(id);
            break;
          }
        }
      }
  }
  const list: Hop[] = [];
  for (const [id, pts] of routes) {
    const kept = stale && !stale.has(id) ? old!.hops!.get(id) : undefined;
    const hops = kept ?? hopsOver(id, pts, srcOf.get(id), order, index);
    byWire.set(id, hops);
    for (const h of hops) list.push(h);
  }
  return { list, byWire };
}

/**
 * Where two versions of one route differ in what they cover: for each column (and, unless only
 * vertical runs matter, each row) the stretches covered by one version and not the other.
 */
function coverageDiff(was: readonly Vec[], now: readonly Vec[], verticalOnly: boolean, add: (b: Box) => void) {
  const runs = (pts: readonly Vec[], vertical: boolean, out: Map<number, [number, number][]>) => {
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1]!, q = pts[i]!;
      const v = same(p.x, q.x) && !same(p.y, q.y);
      const h = same(p.y, q.y) && !same(p.x, q.x);
      if (!v && !h) {
        // A point or a diagonal: treat its whole box as changed.
        if (!same(p.x, q.x) || !same(p.y, q.y)) add(boxOf([p, q]));
        continue;
      }
      if (v !== vertical) continue;
      const at = v ? p.x : p.y;
      const span: [number, number] = v ? [Math.min(p.y, q.y), Math.max(p.y, q.y)] : [Math.min(p.x, q.x), Math.max(p.x, q.x)];
      const list = out.get(at);
      if (list) list.push(span);
      else out.set(at, [span]);
    }
  };
  // Crossings need a strict interior; lanes count every edge up to the ends.
  const covers = (list: [number, number][] | undefined, t: number) =>
    !!list && list.some(([a, b]) => (verticalOnly ? t > a + EPS && t < b - EPS : t >= a - EPS && t <= b + EPS));
  for (const vertical of verticalOnly ? [true] : [true, false]) {
    const before = new Map<number, [number, number][]>();
    const after = new Map<number, [number, number][]>();
    runs(was, vertical, before);
    runs(now, vertical, after);
    for (const at of new Set([...before.keys(), ...after.keys()])) {
      const a = before.get(at), b = after.get(at);
      const ends = [...new Set([...(a ?? []), ...(b ?? [])].flat())].sort((p, q) => p - q);
      const mark = (lo: number, hi: number) => add(vertical ? { x0: at, y0: lo, x1: at, y1: hi } : { x0: lo, y0: at, x1: hi, y1: at });
      for (let i = 0; i < ends.length; i++) {
        const t = ends[i]!;
        if (covers(a, t) !== covers(b, t)) mark(t, t);
        if (i + 1 < ends.length) {
          const mid = (t + ends[i + 1]!) / 2;
          if (covers(a, mid) !== covers(b, mid)) mark(t, ends[i + 1]!);
        }
      }
    }
  }
}

/** Lane entries a trunk adds at a column: its column span and every horizontal run. */
function entries(reqs: RouteReq[], a: Vec, x: number) {
  let y0 = a.y,
    y1 = a.y;
  for (const r of reqs) {
    if (r.b.y < y0) y0 = r.b.y;
    if (r.b.y > y1) y1 = r.b.y;
  }
  return { x, y0, y1, rows: [{ y: a.y, x0: Math.min(a.x, x), x1: Math.max(a.x, x) }, ...reqs.map((r) => ({ y: r.b.y, x0: Math.min(x, r.b.x), x1: Math.max(x, r.b.x) }))] };
}

/** Regions where a query could count a different number of lane entries (closed-interval overlap). */
function entryDiff(p: ReturnType<typeof entries>, q: ReturnType<typeof entries>, add: (b: Box) => void) {
  const diff = (a0: number, a1: number, b0: number, b1: number, box: (lo: number, hi: number) => Box) => {
    if (a0 === b0 && a1 === b1) return;
    // Overlapping one interval but not the other means touching their symmetric difference.
    if (a0 !== b0) add(box(Math.min(a0, b0), Math.max(a0, b0)));
    if (a1 !== b1) add(box(Math.min(a1, b1), Math.max(a1, b1)));
  };
  if (p.x !== q.x) {
    add({ x0: p.x, y0: p.y0, x1: p.x, y1: p.y1 });
    add({ x0: q.x, y0: q.y0, x1: q.x, y1: q.y1 });
  } else diff(p.y0, p.y1, q.y0, q.y1, (lo, hi) => ({ x0: p.x, y0: lo, x1: p.x, y1: hi }));
  // A horizontal drag often changes just one end of a long branch.
  if (p.rows.length === q.rows.length && p.rows.every((r, i) => r.y === q.rows[i]!.y)) {
    for (let i = 0; i < p.rows.length; i++) {
      const a = p.rows[i]!, b = q.rows[i]!;
      diff(a.x0, a.x1, b.x0, b.x1, (x0, x1) => ({ x0, x1, y0: a.y, y1: a.y }));
    }
    return;
  }
  const key = (r: { y: number; x0: number; x1: number }) => `${r.y},${r.x0},${r.x1}`;
  const count = new Map<string, number>();
  for (const r of p.rows) count.set(key(r), (count.get(key(r)) ?? 0) + 1);
  const extra: typeof q.rows = [];
  for (const r of q.rows) {
    const n = count.get(key(r)) ?? 0;
    if (n) count.set(key(r), n - 1);
    else extra.push(r);
  }
  for (const r of p.rows) {
    const n = count.get(key(r)) ?? 0;
    if (n) {
      count.set(key(r), n - 1);
      add({ x0: r.x0, y0: r.y, x1: r.x1, y1: r.y });
    }
  }
  for (const r of extra) add({ x0: r.x0, y0: r.y, x1: r.x1, y1: r.y });
}

/** The largest set of items that kept their relative order (a longest increasing subsequence). */
function longestInOrder(keys: Iterable<string>, before: Map<string, number>): Set<string> {
  const ids: string[] = [];
  const at: number[] = [];
  for (const id of keys) {
    const k = before.get(id);
    if (k === undefined) continue;
    ids.push(id);
    at.push(k);
  }
  const tails: number[] = [];
  const prev = new Int32Array(at.length).fill(-1);
  for (let i = 0; i < at.length; i++) {
    let lo = 0,
      hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (at[tails[mid]!]! < at[i]!) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) prev[i] = tails[lo - 1]!;
    tails[lo] = i;
  }
  const kept = new Set<string>();
  for (let i = tails.length ? tails[tails.length - 1]! : -1; i >= 0; i = prev[i]!) kept.add(ids[i]!);
  return kept;
}

/** Where a horizontal run of one signal crosses a vertical run of another (not at their ends). */
export function findHops(reqs: RouteReq[], routes: Map<string, Vec[]>): Hop[] {
  const srcOf = new Map(reqs.map((r) => [r.id, r.src]));
  const order = new Map<string, number>();
  const index = new SegmentIndex();
  for (const [id, pts] of routes) {
    order.set(id, order.size);
    index.set(id, pts, srcOf.get(id));
  }
  return hopsFor(routes, srcOf, order, index, undefined, null).list;
}

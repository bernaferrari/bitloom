/**
 * Scene index for the 2D canvas: everything the renderer needs that only changes when the circuit changes
 * (part geometry, placed pins, wire routes, path strings, bounding boxes, lookups by id).
 *
 * Pure logic, no DOM — safe to use in tests and benchmarks.
 */
import { planRoutes, type Hop, type RoutePlan, type RouteReq } from "../model/plan";
import { G, type Circuit, type Part, type Project, type Side, type Vec, type Wire } from "../model/types";
import { partGeom, type PinSpec } from "../model/library";
import { labelObstacle, partBounds, distToPolyline, distToSegment, placedPins, rotatedSize, routeWithVia } from "../model/geometry";

import { roundWirePolyline } from "../model/wireCrossings";
import { WIRE_BEND, wirePath2D } from "./wireHops2D";

export type Geom = ReturnType<typeof partGeom>;

export interface PinInfo {
  /** Index into Scene.pins (also into SceneNets.pin). */
  idx: number;
  /** `${part}:${pin}` */
  key: string;
  part: string;
  spec: PinSpec;
  /** Grid units. */
  pos: Vec;
  dir: Vec;
  side: Side;
}

export interface PartInfo {
  part: Part;
  geom: Geom;
  /** Bounds in grid units. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  pins: PinInfo[];
}

export interface WireInfo {
  /** Index into Scene.wires (also into SceneNets.wire). */
  idx: number;
  wire: Wire;
  /** Route in grid units. */
  pts: Vec[];
  /** Rendered centerline in world pixels, including crossing bridges. */
  px: Vec[];
  /** Visible overpass spans, redrawn over crossing wires without changing connectivity. */
  bridges: Vec[][];
  /** Rounded SVG path in world pixels (also used to build a canvas Path2D). */
  d: string;
  /** Corners (world px) kept square at junctions with ambiguous incoming directions. */
  square: Vec[];
  /** Cumulative pixel length at each route point; last entry = total length. */
  cum: number[];
  len: number;
  /** Bounding box in grid units. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  width: number;
  toWidth: number;
  mismatch: boolean;
  /** Midpoint of the longest straight run (grid units) — where the bus value pill goes. */
  mid: Vec | null;
  /** Delivery into a hub terminal (workshop). */
  toHub: boolean;
  /** Part of a clock line (driven by a clock, or feeding a clock input): drawn with a fine tick pattern. */
  clock?: boolean;
  from: PartInfo;
  to: PartInfo;
}

export interface Scene {
  /** Branch points of fanned-out signals (grid units). */
  junctions: RoutePlan["junctions"];
  /** Junctions where the paths themselves form a directional fork. */
  forks: ReadonlySet<string>;
  /** Where two different signals cross (grid units). */
  hops: Hop[];
  circuit: Circuit;
  project: Project;
  parts: PartInfo[];
  partById: Map<string, PartInfo>;
  pins: PinInfo[];
  pinByKey: Map<string, PinInfo>;
  wires: WireInfo[];
  wireById: Map<string, WireInfo>;
  /** Number of wires leaving each output pin key. */
  fanout: Map<string, number>;
  connectedIn: Set<string>;
  connectedOut: Set<string>;
  /** The route plan, kept so the next edit re-plans incrementally. */
  plan?: RoutePlan;
}

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function partInfo(part: Part, project: Project, prev: PartInfo | undefined): PartInfo {
  // Reuse when the part object is unchanged (drags keep untouched parts by reference).
  if (prev && prev.part === part && part.kind !== "chip") return prev;
  const geom = partGeom(part, project);
  // Chip geometry is cached per circuit object, so identity also tells us the chip definition is unchanged.
  if (prev && prev.part === part && prev.geom === geom) return prev;
  const s = rotatedSize(geom.w, geom.h, part.rot);
  const pins: PinInfo[] = placedPins(part, project).map((pp) => ({ idx: -1, key: `${part.id}:${pp.spec.id}`, part: part.id, spec: pp.spec, pos: pp.pos, dir: pp.dir, side: pp.side }));
  return { part, geom, x0: part.x, y0: part.y, x1: part.x + s.w, y1: part.y + s.h, pins };
}

function longestRunMid(pts: Vec[]): Vec | null {
  let best = 0;
  let mid: Vec | null = null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const l = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    if (l > best) {
      best = l;
      mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  }
  return best >= 3 ? mid : null;
}

const samePts = (p: Vec[], q: Vec[]) => p === q || (p.length === q.length && p.every((v, i) => v.x === q[i]!.x && v.y === q[i]!.y));

/** Stable across floating-point noise on imported tracks. */
export const nodeKey = (x: number, y: number) => `${Math.round(x * 100)},${Math.round(y * 100)}`;

// A signal's routes run from driver to sink. Rounding each turn where
// they part naturally draws either a slip lane or a two-way fork. Keep
// a conventional dot if there isn't one unambiguous incoming direction.
function classifyJunctions(plan: RoutePlan) {
  const square = new Set(plan.junctions.map(({ x, y }) => nodeKey(x, y)));
  const forks = new Set<string>();
  if (!square.size) return { square, forks };
  const arrivals = new Map<string, string>();
  for (const route of plan.routes.values()) {
    for (let i = 1; i < route.length - 1; i++) {
      const a = route[i - 1]!,
        b = route[i]!,
        c = route[i + 1]!;
      const key = nodeKey(b.x, b.y);
      if (!square.has(key) || a.x === c.x || a.y === c.y) continue;
      const dir = a.x === b.x ? (a.y < b.y ? "down" : "up") : a.x < b.x ? "right" : "left";
      const prior = arrivals.get(key);
      arrivals.set(key, prior === undefined || prior === dir ? dir : "mixed");
    }
  }
  for (const [key, dir] of arrivals)
    if (dir !== "mixed") {
      square.delete(key);
      forks.add(key);
    }
  return { square, forks };
}

function wireInfo(wire: Wire, from: PartInfo, to: PartInfo, prev: WireInfo | undefined, planned: Vec[] | undefined, nodes: Set<string>): WireInfo | null {
  if (prev && planned === prev.pts && prev.wire === wire && prev.from === from && prev.to === to && !prev.square.length && !nodes.size) return prev;
  const a = from.pins.find((p) => p.spec.id === wire.from.pin);
  const b = to.pins.find((p) => p.spec.id === wire.to.pin);
  if (!a || !b) return null;
  const pts = planned ?? routeWithVia(a.pos, a.dir, b.pos, b.dir, wire.via);
  const corners: Vec[] = [];
  if (nodes.size) for (let i = 1; i < pts.length - 1; i++) if (nodes.has(nodeKey(pts[i]!.x, pts[i]!.y))) corners.push({ x: pts[i]!.x * G, y: pts[i]!.y * G });
  if (prev && prev.wire === wire && prev.from === from && prev.to === to && samePts(prev.pts, pts) && samePts(prev.square, corners)) return prev;
  // Splits follow their driver. Separate signals stay on their route
  // centerlines and the canvas draws the tunnel at paint time.
  const visual = wirePath2D(pts.map((p) => ({ x: p.x * G, y: p.y * G })), [], corners);
  const px = visual.points;
  const cum = [0];
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (let i = 0; i < px.length; i++) {
    const p = { x: px[i]!.x / G, y: px[i]!.y / G };
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
    if (i > 0) cum.push(cum[i - 1]! + Math.hypot(px[i]!.x - px[i - 1]!.x, px[i]!.y - px[i - 1]!.y));
  }
  return {
    idx: -1,
    wire,
    pts,
    px,
    d: visual.path,
    square: corners,
    bridges: visual.bridges,
    cum,
    len: cum[cum.length - 1]!,
    x0,
    y0,
    x1,
    y1,
    width: a.spec.width,
    toWidth: b.spec.width,
    mismatch: a.spec.width !== b.spec.width,
    mid: a.spec.width > 1 || b.spec.width > 1 ? longestRunMid(pts) : null,
    toHub: wire.to.part.startsWith("hub_o"),
    from,
    to,
  };
}

/** A wire joined to its two placed parts: kept while the wire and both parts are unchanged. */
interface WireLink {
  from: PartInfo;
  to: PartInfo;
  outKey: string;
  inKey: string;
  clock: boolean;
  req: RouteReq | null;
  via: Wire["via"];
  /** The ends it was made for (a wire object edited in place gets a new link). */
  ends: readonly [string, string, string, string];
}
const wireLinks = new WeakMap<Wire, WireLink>();
// Keep endpoint snapshots separate from mutable document wires. A drag can
// reuse the connectivity index even when it moves both ends of a branch.
const sceneLinks = new WeakMap<Scene, (WireLink | null)[]>();

function linkOf(w: Wire, from: PartInfo | undefined, to: PartInfo | undefined, project: Project): WireLink | null {
  if (!from || !to) return null;
  const known = wireLinks.get(w);
  if (known && known.from === from && known.to === to && known.via === w.via && known.ends[0] === w.from.part && known.ends[1] === w.from.pin && known.ends[2] === w.to.part && known.ends[3] === w.to.pin) return known;
  const a = from.pins.find((p) => p.spec.id === w.from.pin);
  const b = to.pins.find((p) => p.spec.id === w.to.pin);
  const outKey = `${w.from.part}:${w.from.pin}`;
  const req: RouteReq | null = a && b ? { id: w.id, src: outKey, a: a.pos, da: a.dir, b: b.pos, db: b.dir, via: w.via, ...(w.from.part === w.to.part ? { body: partBounds(from.part, project) } : {}) } : null;
  const clock = from.part.kind === "clock" || !!b?.spec.clock;
  const link = { from, to, clock, outKey, inKey: `${w.to.part}:${w.to.pin}`, req, via: w.via, ends: [w.from.part, w.from.pin, w.to.part, w.to.pin] as const };
  wireLinks.set(w, link);
  return link;
}

/** One obstacle object per placed part, so an unchanged part is recognised by identity. */
const obstacles = new WeakMap<PartInfo, { x: number; y: number; w: number; h: number }>();
function obstacleOf(p: PartInfo) {
  let o = obstacles.get(p);
  if (!o) obstacles.set(p, (o = { x: p.x0, y: p.y0, w: p.x1 - p.x0, h: p.y1 - p.y0 }));
  return o;
}

/**
 * Index a circuit for rendering. Pass the previous scene to reuse parts and wire routes that did not change
 * (dragging one part re-routes only the wires touching it).
 */
export function buildScene(circuit: Circuit, project: Project, prev?: Scene | null, settle = false): Scene {
  // React's development double render asks for the same scene twice in a row: hand back the first.
  const last = lastBuild;
  const stamp = stampOf(circuit);
  if (last && last.circuit === circuit && last.project === project && last.settle === settle && last.prev === (prev ?? null) && sameStamp(last.stamp, stamp)) return last.scene;
  const scene = buildSceneNow(circuit, project, prev, settle);
  lastBuild = { circuit, project, prev: prev ?? null, scene, stamp, settle };
  return scene;
}

let lastBuild: { circuit: Circuit; project: Project; prev: Scene | null; scene: Scene; settle: boolean; stamp: unknown[] } | null = null;

/** Everything a scene reads from the circuit, so a document edited in place is never served stale. */
function stampOf(circuit: Circuit): unknown[] {
  const out: unknown[] = [circuit.parts.length, circuit.wires.length];
  for (const p of circuit.parts) out.push(p, p.x, p.y, p.rot, p.kind, p.props, p.label);
  for (const w of circuit.wires) out.push(w, w.via, w.from, w.to, w.from.part, w.from.pin, w.to.part, w.to.pin);
  return out;
}
const sameStamp = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((v, i) => v === b[i]);

function buildSceneNow(circuit: Circuit, project: Project, prev: Scene | null | undefined, settle: boolean): Scene {
  const reuse = prev && prev.circuit.id === circuit.id ? prev : null;
  const parts: PartInfo[] = [];
  const partById = new Map<string, PartInfo>();
  const pins: PinInfo[] = [];
  const pinByKey = new Map<string, PinInfo>();
  for (const part of circuit.parts) {
    const info = partInfo(part, project, reuse?.partById.get(part.id));
    parts.push(info);
    partById.set(part.id, info);
    // Reused PinInfo objects are re-indexed in place; the previous scene is discarded once this one exists.
    for (const pin of info.pins) {
      pin.idx = pins.length;
      pins.push(pin);
      pinByKey.set(pin.key, pin);
    }
  }
  // Route every wire together: shared trunks, separate lanes, junction dots and crossing hops.
  const reqs: RouteReq[] = [];
  const links: (WireLink | null)[] = [];
  const before = reuse && sceneLinks.get(reuse);
  let connected = before?.length === circuit.wires.length ? reuse : null;
  const clockSources = new Set<string>();
  for (const w of circuit.wires) {
    const link = linkOf(w, partById.get(w.from.part), partById.get(w.to.part), project);
    const old = before?.[links.length];
    if (!link || (old !== link && (old?.outKey !== link.outKey || old.inKey !== link.inKey))) connected = null;
    links.push(link);
    if (link?.req) reqs.push(link.req);
    if (link?.clock) clockSources.add(link.outKey);
    else if (!link && (partById.get(w.from.part)?.part.kind === "clock" || pinByKey.get(`${w.to.part}:${w.to.pin}`)?.spec.clock)) {
      clockSources.add(`${w.from.part}:${w.from.pin}`);
    }
  }
  // Automatic routes go around part bodies (the same obstacles routeCircuit uses for thumbnails and 3D).
  // `settle`: an idle re-plan finishes the detours an edit's frame budget left undone.
  const bodies=parts.map(obstacleOf);
  for(const [i,info] of parts.entries()){
    const label=labelObstacle(info.part,bodies[i]!);
    if(label)bodies.push(label);
  }
  const plan = planRoutes(reqs, bodies, reuse?.plan, { settle });
  const wires: WireInfo[] = [];
  const wireById = new Map<string, WireInfo>();
  const fanout = connected?.fanout ?? new Map<string, number>();
  const connectedIn = connected?.connectedIn ?? new Set<string>();
  const connectedOut = connected?.connectedOut ?? new Set<string>();
  const { square: nodes, forks } = classifyJunctions(plan);
  for (let i = 0; i < circuit.wires.length; i++) {
    const w = circuit.wires[i]!;
    const link = links[i];
    const outKey = link ? link.outKey : `${w.from.part}:${w.from.pin}`;
    if (!connected) {
      fanout.set(outKey, (fanout.get(outKey) ?? 0) + 1);
      connectedOut.add(outKey);
      connectedIn.add(link ? link.inKey : `${w.to.part}:${w.to.pin}`);
    }
    if (!link) continue;
    let info = wireInfo(w, link.from, link.to, reuse?.wireById.get(w.id), plan.routes.get(w.id), nodes);
    if (!info) continue;
    const clock = clockSources.has(outKey);
    if ((info.idx !== wires.length && info.idx !== -1) || (info.clock ?? false) !== clock) info = { ...info };
    info.idx = wires.length;
    info.clock = clock;
    wires.push(info);
    wireById.set(w.id, info);
  }
  const scene: Scene = {
    circuit, project, parts, partById, pins, pinByKey, wires, wireById,
    fanout, connectedIn, connectedOut, junctions: plan.junctions, forks, plan,
    get hops() { return plan.hops; },
  };
  sceneLinks.set(scene, links);
  // Copying scene metadata shouldn't force a full crossing calculation.
  Object.defineProperty(scene, "hops", { enumerable: false });
  return scene;
}

/* ---------- Nets (per engine compile) ---------- */

export interface NetSource {
  netAt(partId: string, pinId: string, dir: "in" | "out"): number;
}

export interface SceneNets {
  /** Driver net of each wire (index = WireInfo.idx). */
  wire: Int32Array;
  /** Net seen at each pin (index = PinInfo.idx). */
  pin: Int32Array;
}

/**
 * Resolve every wire's and pin's net once per compile so render loops only read numbers. With the
 * previous scene and its nets (same compile), unchanged pins keep their net without asking the engine.
 */
export function computeNets(scene: Scene, eng: NetSource, before?: { scene: Scene; nets: SceneNets } | null): SceneNets {
  const wire = new Int32Array(scene.wires.length);
  const pin = new Int32Array(scene.pins.length);
  const old = before && before.scene.circuit.id === scene.circuit.id ? before : null;
  // Positions in the old pin list are the old indices (reused pin objects were re-indexed in place).
  const at = new Map<string, number>();
  old?.scene.pins.forEach((p, i) => at.set(p.key, i));
  for (const p of scene.pins) {
    const i = at.get(p.key);
    pin[p.idx] = i !== undefined && old!.scene.pins[i]!.spec.dir === p.spec.dir ? old!.nets.pin[i]! : eng.netAt(p.part, p.spec.id, p.spec.dir);
  }
  for (const w of scene.wires) {
    const src = scene.pinByKey.get(`${w.wire.from.part}:${w.wire.from.pin}`);
    wire[w.idx] = src && src.spec.dir === "out" ? pin[src.idx]! : eng.netAt(w.wire.from.part, w.wire.from.pin, "out");
  }
  return { wire, pin };
}

/* ---------- Viewport & level of detail ---------- */

/** Below this zoom the canvas draws simplified parts and thin wires, without pins, labels or packets. */
export const LOD_ZOOM = 0.45;
/** At or above this zoom chips and boxes show their live pin legend. */
export const DETAIL_ZOOM = 1.6;

/**
 * The zoom the board was last framed at by Fit, when the circuit is small enough to draw in full.
 * A phone frames a modest example below LOD_ZOOM; it should still open with real parts, not blobs.
 */
let fittedZoom = Infinity;
export function setFittedZoom(zoom: number) {
  fittedZoom = zoom > 0 ? zoom : Infinity;
}

/** Simplified drawing: far zoomed out, and clearly further out than where Fit framed the board. */
export const isLod = (zoom: number) => zoom < Math.min(LOD_ZOOM, fittedZoom * 0.75);

/** Visible world rectangle in grid units, grown by `marginPx` screen pixels on every side. */
export function viewRect(cam: { x: number; y: number; zoom: number }, w: number, h: number, marginPx = 80): Rect {
  const m = marginPx / cam.zoom;
  return { x0: (cam.x - m) / G, y0: (cam.y - m) / G, x1: (cam.x + w / cam.zoom + m) / G, y1: (cam.y + h / cam.zoom + m) / G };
}

export const intersects = (a: Rect, b: Rect) => a.x0 <= b.x1 && a.x1 >= b.x0 && a.y0 <= b.y1 && a.y1 >= b.y0;

export function visibleParts(scene: Scene, r: Rect): PartInfo[] {
  const out: PartInfo[] = [];
  // Labels sit a little outside the body; grow by 1 unit so they do not pop at the edge.
  for (const p of scene.parts) if (p.x0 - 3 <= r.x1 && p.x1 + 3 >= r.x0 && p.y0 - 2 <= r.y1 && p.y1 + 1 >= r.y0) out.push(p);
  return out;
}

export function visibleWires(scene: Scene, r: Rect): WireInfo[] {
  const out: WireInfo[] = [];
  for (const w of scene.wires) if (intersects(w, r)) out.push(w);
  return out;
}

export function visiblePins(parts: PartInfo[]): PinInfo[] {
  const out: PinInfo[] = [];
  for (const p of parts) for (const pin of p.pins) out.push(pin);
  return out;
}

// Hit-test the same curves that the user sees. Keep the orthogonal
// control points for editing and sample only wires near the pointer.
const hitPaths = new WeakMap<WireInfo, Vec[]>();
function hitPath(w: WireInfo) {
  if (w.px.length < 3 || w.bridges.length) return w.px;
  let path = hitPaths.get(w);
  if (!path) {
    path = roundWirePolyline(w.px, [], WIRE_BEND, 6, (p) =>
      w.square.some((q) => q.x === p.x && q.y === p.y),
    );
    hitPaths.set(w, path);
  }
  return path;
}

// Only a crossing has two runs that continue on both sides. A turn
// or the end of a branch should still use the usual distance test.
function upperAtCrossing(a: WireInfo, b: WireInfo, p: Vec) {
  const i = pickSegment(a, p), j = pickSegment(b, p);
  if (i < 0 || j < 0) return null;
  const a0 = a.pts[i]!, a1 = a.pts[i + 1]!;
  const b0 = b.pts[j]!, b1 = b.pts[j + 1]!;
  const horizontal = a0.y === a1.y;
  if (horizontal === (b0.y === b1.y)) return null;
  const h0 = horizontal ? a0 : b0, h1 = horizontal ? a1 : b1;
  const v0 = horizontal ? b0 : a0, v1 = horizontal ? b1 : a1;
  if ((v0.x - h0.x) * (v0.x - h1.x) >= 0 || (h0.y - v0.y) * (h0.y - v1.y) >= 0) return null;
  return horizontal ? a : b;
}

/** Nearest wire within `tol` grid units of p (grid units), or null. Bounding boxes reject most wires cheaply. */
export function pickWire(scene: Scene, p: Vec, tol: number): WireInfo | null {
  let best: WireInfo | null = null;
  let bestD = tol;
  let bestBridge = false;
  const pixel = { x: p.x * G, y: p.y * G };
  for (const w of scene.wires) {
    if (p.x < w.x0 - tol || p.x > w.x1 + tol || p.y < w.y0 - tol || p.y > w.y1 + tol) continue;
    const d = distToPolyline(pixel, hitPath(w)) / G;
    if (d > tol) continue;
    // Resolve an overlap from the two nearby runs. Scanning every
    // crossing on each pointer move is expensive on flattened CPUs.
    if (best && d <= 0.2 && bestD <= 0.2) {
      const upper = upperAtCrossing(w, best, p);
      if (upper) return upper;
    }
    // The bridge is painted above its crossing. Pick that visible stroke in its separator gap.
    const bridge = w.bridges.some((path) => distToPolyline(pixel, path) <= Math.min(tol * G, 3));
    if (!best || (bridge && !bestBridge) || (bridge === bestBridge && d <= bestD)) {
      bestD = d;
      bestBridge = bridge;
      best = w;
    }
  }
  return best;
}

/** Index of the route segment of `w` nearest to p (grid units): segment k runs from pts[k] to pts[k+1]. */
export function pickSegment(w: Pick<WireInfo, "pts">, p: Vec): number {
  let best = -1;
  let bestD = Infinity;
  for (let i = 1; i < w.pts.length; i++) {
    const d = distToSegment(p, w.pts[i - 1]!, w.pts[i]!);
    if (d < bestD) {
      bestD = d;
      best = i - 1;
    }
  }
  return best;
}

/** Point at distance `s` (pixels) along a wire route, using the precomputed cumulative lengths. */
export function pointAtLength(w: Pick<WireInfo, "px" | "cum">, s: number): Vec {
  const { px, cum } = w;
  if (px.length === 0) return { x: 0, y: 0 };
  if (s <= 0) return px[0]!;
  // binary search the segment
  let lo = 1;
  let hi = cum.length - 1;
  if (s >= cum[hi]!) return px[hi]!;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid]! < s) lo = mid + 1;
    else hi = mid;
  }
  const a = px[lo - 1]!;
  const b = px[lo]!;
  const l = cum[lo]! - cum[lo - 1]!;
  const k = l === 0 ? 0 : (s - cum[lo - 1]!) / l;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

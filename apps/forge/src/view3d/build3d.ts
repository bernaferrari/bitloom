import { partBounds, placedPins, distToPolyline, routeObstacles, type PlacedPin } from "../model/geometry";
import { planRoutes, type RoutePlan, type RouteReq } from "../model/plan";
import type { Circuit, Part, Project, Vec } from "../model/types";
import { connectionCompatibility } from "../model/connection";
import { wireDraftPoints } from "../model/wireDraftRoute";

/** Route every wire the way the 2D canvas does (shared trunks, junction dots, crossing hops). */
export function planCircuit(circuit: Circuit, project: Project): RoutePlan {
  const parts = new Map(circuit.parts.map((p) => [p.id, p]));
  const cache = new Map<string, PlacedPin[]>();
  const pinsOfPart = (p: Part) => {
    let c = cache.get(p.id);
    if (!c) cache.set(p.id, (c = placedPins(p, project)));
    return c;
  };
  const reqs: RouteReq[] = [];
  for (const w of circuit.wires) {
    const pa = parts.get(w.from.part);
    const pb = parts.get(w.to.part);
    if (!pa || !pb) continue;
    const a = pinsOfPart(pa).find((x) => x.spec.id === w.from.pin);
    const b = pinsOfPart(pb).find((x) => x.spec.id === w.to.pin);
    if (a && b) reqs.push({ id: w.id, src: `${w.from.part}:${w.from.pin}`, a: a.pos, da: a.dir, b: b.pos, db: b.dir, via: w.via, ...(pa.id === pb.id ? { body: partBounds(pa, project) } : {}) });
  }
  // Same obstacles as the 2D board, so a wire never takes a different road in 3D.
  return planRoutes(reqs, routeObstacles(circuit, project));
}

export { roundPolyline } from "../model/wireCrossings";

/** Split a polyline's horizontal runs around hop points (gap of ±r), returning the pieces. */
export function cutHops(points: Vec[], hops: Vec[], r: number): Vec[][] {
  if (!hops.length) return [points];
  const pieces: Vec[][] = [];
  let cur: Vec[] = [points[0]!];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (Math.abs(a.y - b.y) < 1e-6) {
      const dir = Math.sign(b.x - a.x) || 1;
      const lo = Math.min(a.x, b.x);
      const hi = Math.max(a.x, b.x);
      const hs = hops.filter((h) => Math.abs(h.y - a.y) < 1e-6 && h.x - r > lo - 1e-6 && h.x + r < hi + 1e-6).sort((p, q) => (p.x - q.x) * dir);
      for (const h of hs) {
        cur.push({ x: h.x - r * dir, y: a.y });
        pieces.push(cur);
        cur = [{ x: h.x + r * dir, y: a.y }];
      }
    }
    cur.push(b);
  }
  pieces.push(cur);
  return pieces.filter((p) => p.length > 1);
}

/* Pure helpers for building inside the 3D world (no three.js here, so they are unit-testable). */

/** A pin in grid units, with the outward direction a belt leaves it. */
export interface PinPick {
  part: string;
  pin: string;
  dir: "in" | "out";
  width: number;
  label?: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export function pinsOf(circuit: Circuit, project: Project): PinPick[] {
  const out: PinPick[] = [];
  for (const part of circuit.parts) {
    let pins;
    try {
      pins = placedPins(part, project);
    } catch {
      continue;
    }
    for (const p of pins) out.push({ part: part.id, pin: p.spec.id, dir: p.spec.dir, width: p.spec.width ?? 1, label: p.spec.label, x: p.pos.x, y: p.pos.y, dx: p.dir.x, dy: p.dir.y });
  }
  return out;
}

/** The same constant-time port policy used by the schematic and actual connection edits. */
export const canConnect = (from: Pick<PinPick, "part" | "pin" | "dir" | "width">, to: Pick<PinPick, "part" | "pin" | "dir" | "width">) => connectionCompatibility(from, to) === "connect";

/** Nearest pin within `tol` grid units of (gx, gy), optionally filtered. */
export function nearestPin(pins: PinPick[], gx: number, gy: number, tol: number, accept?: (p: PinPick) => boolean): PinPick | null {
  let best: PinPick | null = null;
  let bd = tol * tol;
  for (const p of pins) {
    const dx = p.x - gx;
    const dy = p.y - gy;
    const d = dx * dx + dy * dy;
    if (d < bd && (!accept || accept(p))) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** Orthogonal belt preview from a pin to a target pin, or to a free cursor point. */
export function previewRoute(from: PinPick, to: PinPick | null, cursor: Vec, body?: ReturnType<typeof partBounds>): Vec[] {
  return wireDraftPoints(
    { pos: { x: from.x, y: from.y }, dir: { x: from.dx, y: from.dy }, spec: { dir: from.dir } },
    { x: Math.round(cursor.x * 2) / 2, y: Math.round(cursor.y * 2) / 2 },
    to ? { pos: { x: to.x, y: to.y }, dir: { x: to.dx, y: to.dy }, spec: { dir: to.dir } } : undefined,
    body,
  );
}

export interface FootRect {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Smallest footprint under a point (forgiving by `pad`). */
export function rectUnder(rects: FootRect[], gx: number, gy: number, pad = 0.2): string | null {
  let best: string | null = null;
  let area = Infinity;
  for (const r of rects) {
    if (gx < r.x0 - pad || gx > r.x1 + pad || gy < r.y0 - pad || gy > r.y1 + pad) continue;
    const a = (r.x1 - r.x0) * (r.y1 - r.y0);
    if (a < area) {
      area = a;
      best = r.id;
    }
  }
  return best;
}

/** Parts whose footprint touches a box (grid units, any corner order). */
export function rectsInBox(rects: FootRect[], ax: number, ay: number, bx: number, by: number): string[] {
  const x0 = Math.min(ax, bx);
  const x1 = Math.max(ax, bx);
  const y0 = Math.min(ay, by);
  const y1 = Math.max(ay, by);
  return rects.filter((r) => r.x0 < x1 && r.x1 > x0 && r.y0 < y1 && r.y1 > y0).map((r) => r.id);
}

/** True when a footprint would overlap an existing one (touching edges is fine). */
export function overlaps(rects: FootRect[], x: number, y: number, w: number, h: number, ignore?: Set<string>): boolean {
  for (const r of rects) {
    if (ignore?.has(r.id)) continue;
    if (x < r.x1 && x + w > r.x0 && y < r.y1 && y + h > r.y0) return true;
  }
  return false;
}

/** Belt (wire) closest to a point within `tol` grid units. */
export function wireUnder(routes: Map<string, Vec[]>, gx: number, gy: number, tol: number): string | null {
  let best: string | null = null;
  let bd = tol;
  const p = { x: gx, y: gy };
  for (const [id, pts] of routes) {
    const d = distToPolyline(p, pts);
    if (d < bd) {
      bd = d;
      best = id;
    }
  }
  return best;
}

/**
 * The "drop" a placed part makes: falls in (stretched), squashes on impact, wobbles back.
 * `ms` since the drop started, `height` world units to fall. `impact` is true from the landing frame.
 */
export const DROP_FALL = 210;
export const DROP_SETTLE = 330;
export function dropPose(ms: number, height = 0.55): { y: number; sx: number; sy: number; impact: boolean; done: boolean } {
  if (ms < DROP_FALL) {
    const t = Math.max(0, ms) / DROP_FALL;
    return { y: height * (1 - t * t), sx: 0.94, sy: 1.12, impact: false, done: false };
  }
  const u = Math.min(1, (ms - DROP_FALL) / DROP_SETTLE);
  const sq = 0.3 * (1 - u) * (1 - u) * Math.cos(u * Math.PI * 2.2);
  return { y: 0, sx: 1 + sq * 0.5, sy: 1 - sq, impact: true, done: u >= 1 };
}

export interface ProjectedWirePoint extends Vec {
  depth: number;
  /** Visible half-width of the shaft ending at this point, in screen pixels. */
  strokeRadius?: number;
}

/** Actual stroke coverage has front-depth priority; forgiving empty space uses nearest distance. */
export function projectedWireUnder(routes: ReadonlyMap<string, readonly ProjectedWirePoint[]>, x: number, y: number, tolerance: number): string | null {
  let nearest: string | null = null, distance = tolerance;
  let visible: string | null = null, frontDepth = Infinity, strokeDistance = Infinity;
  for (const [id, points] of routes) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!;
      if (a.depth < -1 || a.depth > 1 || b.depth < -1 || b.depth > 1) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const lengthSq = dx * dx + dy * dy;
      const t = lengthSq ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lengthSq)) : 0;
      const d = Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
      const z = a.depth + (b.depth - a.depth) * t;
      const radius = b.strokeRadius ?? .5;
      if (d <= radius && (z < frontDepth - 1e-7 || (Math.abs(z - frontDepth) <= 1e-7 && d < strokeDistance))) {
        visible = id; frontDepth = z; strokeDistance = d;
      }
      if (d <= tolerance && d < distance) { nearest = id; distance = d; }
    }
  }
  return visible ?? nearest;
}

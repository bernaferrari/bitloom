import { placedPins, routeWire, distToPolyline } from "../model/geometry";
import type { Circuit, Project, Vec } from "../model/types";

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

/** Same rule as the 2D editor: opposite direction, different part. */
export const canConnect = (from: { part: string; dir: "in" | "out" }, to: { part: string; dir: "in" | "out" }) => to.dir !== from.dir && to.part !== from.part;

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
export function previewRoute(from: PinPick, to: PinPick | null, cursor: Vec): Vec[] {
  const a = { x: from.x, y: from.y };
  const da = { x: from.dx, y: from.dy };
  if (to) {
    const b = { x: to.x, y: to.y };
    const db = { x: to.dx, y: to.dy };
    return from.dir === "out" ? routeWire(a, da, b, db) : routeWire(b, db, a, da).reverse();
  }
  const end = { x: Math.round(cursor.x * 2) / 2, y: Math.round(cursor.y * 2) / 2 };
  const back = { x: -da.x, y: -da.y };
  const db = Math.abs(end.x - a.x) > Math.abs(end.y - a.y) ? { x: Math.sign(a.x - end.x) || back.x, y: 0 } : { x: 0, y: Math.sign(a.y - end.y) || back.y };
  return routeWire(a, da, end, db);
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

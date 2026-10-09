import { partGeom, type PinSpec } from "./library";
import type { Circuit, Part, Project, Rot, Side, Vec } from "./types";

export function rotatedSize(w: number, h: number, rot: Rot) {
  return rot % 2 === 0 ? { w, h } : { w: h, h: w };
}

/** Rotate a local point (inside a w × h body) clockwise by rot quarter turns. */
export function rotateLocal(p: Vec, w: number, h: number, rot: Rot): Vec {
  switch (rot) {
    case 1:
      return { x: h - p.y, y: p.x };
    case 2:
      return { x: w - p.x, y: h - p.y };
    case 3:
      return { x: p.y, y: w - p.x };
    default:
      return p;
  }
}

const SIDE_VEC: Record<Side, Vec> = { l: { x: -1, y: 0 }, r: { x: 1, y: 0 }, t: { x: 0, y: -1 }, b: { x: 0, y: 1 } };
const SIDES: Side[] = ["t", "r", "b", "l"];

export function rotateSide(side: Side, rot: Rot): Side {
  return SIDES[(SIDES.indexOf(side) + rot) % 4]!;
}

export function localPin(pin: PinSpec, w: number, h: number): Vec {
  switch (pin.side) {
    case "l":
      return { x: 0, y: pin.at };
    case "r":
      return { x: w, y: pin.at };
    case "t":
      return { x: pin.at, y: 0 };
    case "b":
      return { x: pin.at, y: h };
  }
}

export interface PlacedPin {
  spec: PinSpec;
  pos: Vec;
  dir: Vec;
  side: Side;
}

export function placedPins(part: Part, project: Project): PlacedPin[] {
  const g = partGeom(part, project);
  return g.pins.map((spec) => {
    const lp = rotateLocal(localPin(spec, g.w, g.h), g.w, g.h, part.rot);
    const side = rotateSide(spec.side, part.rot);
    return { spec, pos: { x: part.x + lp.x, y: part.y + lp.y }, dir: SIDE_VEC[side], side };
  });
}

export function partBounds(part: Part, project: Project) {
  const g = partGeom(part, project);
  const s = rotatedSize(g.w, g.h, part.rot);
  return { x: part.x, y: part.y, w: s.w, h: s.h };
}

export function findPin(part: Part, pinId: string, project: Project) {
  return placedPins(part, project).find((p) => p.spec.id === pinId);
}

/* ---------- Routing ---------- */

const eq = (a: number, b: number) => Math.abs(a - b) < 1e-6;

function simplify(points: Vec[]): Vec[] {
  const out: Vec[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && eq(last.x, p.x) && eq(last.y, p.y)) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2]!;
      const b = out[out.length - 1]!;
      if ((eq(a.x, b.x) && eq(b.x, p.x)) || (eq(a.y, b.y) && eq(b.y, p.y))) {
        out[out.length - 1] = p;
        continue;
      }
    }
    out.push(p);
  }
  return out;
}

/** Orthogonal route between two pins. Directions point outward from each pin. */
export function routeWire(a: Vec, da: Vec, b: Vec, db: Vec, lane = 0): Vec[] {
  const stub = 1;
  const a1 = { x: a.x + da.x * stub, y: a.y + da.y * stub };
  const b1 = { x: b.x + db.x * stub, y: b.y + db.y * stub };
  const pts: Vec[] = [a];
  const aH = da.y === 0;
  const bH = db.y === 0;
  if (aH && bH) {
    const forward = da.x > 0 ? b1.x >= a1.x - 0.01 : b1.x <= a1.x + 0.01;
    if (forward && da.x === -db.x) {
      const mid = Math.round((a.x + b.x) / 2) + lane;
      pts.push({ x: mid, y: a.y }, { x: mid, y: b.y });
    } else {
      const midY = eq(a.y, b.y) ? a.y + 3 + lane : Math.round((a.y + b.y) / 2) + lane;
      const xa = da.x > 0 ? Math.max(a1.x, da.x === db.x ? b1.x : a1.x) : Math.min(a1.x, da.x === db.x ? b1.x : a1.x);
      const xb = db.x > 0 ? Math.max(b1.x, da.x === db.x ? a1.x : b1.x) : Math.min(b1.x, da.x === db.x ? a1.x : b1.x);
      pts.push({ x: xa, y: a.y }, { x: xa, y: midY }, { x: xb, y: midY }, { x: xb, y: b.y });
    }
  } else if (!aH && !bH) {
    const forward = da.y > 0 ? b1.y >= a1.y : b1.y <= a1.y;
    if (forward && da.y === -db.y) {
      const mid = Math.round((a.y + b.y) / 2) + lane;
      pts.push({ x: a.x, y: mid }, { x: b.x, y: mid });
    } else {
      const midX = Math.round((a.x + b.x) / 2) + lane;
      pts.push({ x: a.x, y: a1.y }, { x: midX, y: a1.y }, { x: midX, y: b1.y }, { x: b.x, y: b1.y });
    }
  } else if (aH) {
    // horizontal out, vertical in
    const okX = da.x > 0 ? b.x >= a1.x : b.x <= a1.x;
    const okY = db.y > 0 ? a.y >= b1.y : a.y <= b1.y;
    if (okX && okY) pts.push({ x: b.x, y: a.y });
    else pts.push(a1, { x: a1.x, y: b1.y }, b1);
  } else {
    const okY = da.y > 0 ? b.y >= a1.y : b.y <= a1.y;
    const okX = db.x > 0 ? a.x >= b1.x : a.x <= b1.x;
    if (okX && okY) pts.push({ x: a.x, y: b.y });
    else pts.push(a1, { x: b1.x, y: a1.y }, b1);
  }
  pts.push(b);
  return simplify(pts);
}

/** SVG path with softly rounded corners. Points are in pixels. */
export function roundedPath(points: Vec[], radius: number): string {
  if (points.length === 0) return "";
  let d = `M${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * r, y: p1.y - ((p1.y - p0.y) / l1) * r };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * r, y: p1.y + ((p2.y - p1.y) / l2) * r };
    d += ` L${a.x} ${a.y} Q${p1.x} ${p1.y} ${b.x} ${b.y}`;
  }
  const last = points[points.length - 1]!;
  d += ` L${last.x} ${last.y}`;
  return d;
}

export function polylineLength(points: Vec[]) {
  let l = 0;
  for (let i = 1; i < points.length; i++) l += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
  return l;
}

export function pointAlong(points: Vec[], t: number): Vec {
  const total = polylineLength(points);
  let target = total * t;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    if (target <= l) {
      const k = l === 0 ? 0 : target / l;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    target -= l;
  }
  return points[points.length - 1] ?? { x: 0, y: 0 };
}

export function distToSegment(p: Vec, a: Vec, b: Vec) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function distToPolyline(p: Vec, pts: Vec[]) {
  let d = Infinity;
  for (let i = 1; i < pts.length; i++) d = Math.min(d, distToSegment(p, pts[i - 1]!, pts[i]!));
  return d;
}

/** Route every wire in a circuit. Parallel wires that share a driver get the same lane. */
export function routeCircuit(circuit: Circuit, project: Project): Map<string, Vec[]> {
  const parts = new Map(circuit.parts.map((p) => [p.id, p]));
  const pinCache = new Map<string, PlacedPin[]>();
  const pinsOf = (p: Part) => {
    let c = pinCache.get(p.id);
    if (!c) {
      c = placedPins(p, project);
      pinCache.set(p.id, c);
    }
    return c;
  };
  const routes = new Map<string, Vec[]>();
  for (const w of circuit.wires) {
    const pa = parts.get(w.from.part);
    const pb = parts.get(w.to.part);
    if (!pa || !pb) continue;
    const a = pinsOf(pa).find((p) => p.spec.id === w.from.pin);
    const b = pinsOf(pb).find((p) => p.spec.id === w.to.pin);
    if (!a || !b) continue;
    routes.set(w.id, routeWire(a.pos, a.dir, b.pos, b.dir));
  }
  return routes;
}

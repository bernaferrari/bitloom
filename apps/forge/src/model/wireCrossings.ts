import type { Vec } from "./types";

const EPS = 1e-6;

/** One continuous overpass. Nearby crossings share a raised deck instead of overlapping humps. */
export interface CrossingSpan {
  x0: number;
  x1: number;
  y: number;
  riseEnd: number;
  fallStart: number;
}

/**
 * Find crossings on the actual straight runs of a rendered (already rounded) route.
 * The caller chooses units. `radius` is each ramp's length and `deck` the flat run kept on each side of
 * a crossing (so the cable clears the one below by its full width, like a road overpass).
 * Ramps stop at bends and endpoints; crossing positions stay exact.
 */
export function crossingSpans(points: readonly Vec[], hops: readonly Vec[], radius: number, deck = 0): CrossingSpan[] {
  const spans: CrossingSpan[] = [];
  if (radius <= 0 || !hops.length) return spans;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    if (Math.abs(a.y - b.y) > EPS || Math.abs(a.x - b.x) < EPS) continue;
    const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
    const xs = [...new Set(hops.filter((h) => Math.abs(h.y - a.y) < EPS && h.x > lo + EPS && h.x < hi - EPS).map((h) => h.x))].sort((x, y) => x - y);
    for (let j = 0; j < xs.length;) {
      const first = xs[j]!;
      let last = first;
      while (j + 1 < xs.length && xs[j + 1]! - last <= 2 * (radius + deck) + EPS) last = xs[++j]!;
      // Near a bend the deck gives way first, so a ramp never turns into a vertical step.
      const before = first - lo, after = hi - last;
      const rampIn = Math.min(radius, before * 0.6), rampOut = Math.min(radius, after * 0.6);
      const riseEnd = first - Math.max(0, Math.min(deck, before - rampIn)), fallStart = last + Math.max(0, Math.min(deck, after - rampOut));
      spans.push({ x0: riseEnd - rampIn, x1: fallStart + rampOut, y: a.y, riseEnd, fallStart });
      j++;
    }
  }
  return spans;
}

/** Short straight ramps and a flat deck (never a wave), with full clearance at every under-wire. */
export function crossingLift(span: CrossingSpan, x: number): number {
  if (x < span.riseEnd) return x <= span.x0 ? 0 : (x - span.x0) / (span.riseEnd - span.x0);
  if (x > span.fallStart) return x >= span.x1 ? 0 : (span.x1 - x) / (span.x1 - span.fallStart);
  return 1;
}

export interface LiftedPoint extends Vec { lift: number }

/** A continuous centerline used by geometry, packets and picking; X/Y retain the logical footprint. */
export function bridgePolyline(points: readonly Vec[], spans: readonly CrossingSpan[], height: number): LiftedPoint[] {
  if (!points.length) return [];
  const out: LiftedPoint[] = [{ ...points[0]!, lift: 0 }];
  const append = (x: number, y: number, lift: number) => {
    const last = out[out.length - 1]!;
    if (Math.abs(last.x - x) < EPS && Math.abs(last.y - y) < EPS && Math.abs(last.lift - lift) < EPS) return;
    out.push({ x, y, lift });
  };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    if (Math.abs(a.y - b.y) < EPS && Math.abs(a.x - b.x) > EPS) {
      const dir = Math.sign(b.x - a.x), lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
      const here = spans.filter((s) => Math.abs(s.y - a.y) < EPS && s.x0 >= lo - EPS && s.x1 <= hi + EPS).sort((p, q) => (p.x0 - q.x0) * dir);
      for (const span of here) {
        const xs: number[] = [];
        // Straight ramps need only their ends; the deck is flat between them.
        xs.push(span.x0, span.riseEnd);
        if (span.fallStart > span.riseEnd + EPS) xs.push(span.fallStart);
        xs.push(span.x1);
        if (dir < 0) xs.reverse();
        for (const x of xs) append(x, a.y, crossingLift(span, x) * height);
      }
    }
    append(b.x, b.y, 0);
  }
  return out;
}

/**
 * The 2D wire path (roundedPath, radius r) as a polyline: each corner becomes a short quadratic arc.
 * Points in the same units as the input.
 */
function roundedWire(points: readonly Vec[], r: number, steps: number, hops: readonly Vec[], sharp?: (p: Vec) => boolean): Vec[] {
  if (points.length < 3) return points.slice();
  const out: Vec[] = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    // A junction corner stays square: branches meet the trunk in a clean T at the node.
    let rr = sharp?.(p1) ? 0 : Math.min(r, l1 / 2, l2 / 2);
    // Leave each real crossing on a straight run, even when it sits very close to a corner.
    for (const h of hops) {
      if (Math.abs(h.y - p1.y) > EPS) continue;
      for (const end of [p0, p2]) {
        if (Math.abs(end.y - p1.y) > EPS || h.x <= Math.min(end.x, p1.x) + EPS || h.x >= Math.max(end.x, p1.x) - EPS) continue;
        rr = Math.min(rr, Math.abs(h.x - p1.x) / 2);
      }
    }
    if (rr <= 1e-6) {
      out.push(p1);
      continue;
    }
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * rr, y: p1.y - ((p1.y - p0.y) / l1) * rr };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * rr, y: p1.y + ((p2.y - p1.y) / l2) * rr };
    out.push(a);
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      out.push({ x: u * u * a.x + 2 * u * t * p1.x + t * t * b.x, y: u * u * a.y + 2 * u * t * p1.y + t * t * b.y });
    }
    out.push(b);
  }
  out.push(points[points.length - 1]!);
  return out;
}

/** Round ordinary bends with no crossing constraints. */
export function roundPolyline(points: readonly Vec[], r: number, steps = 4): Vec[] {
  return roundedWire(points, r, steps, []);
}

/** Round bends without erasing a crossing near the end of a short straight run. */
export function roundWirePolyline(points: readonly Vec[], hops: readonly Vec[], r: number, steps = 4, sharp?: (p: Vec) => boolean): Vec[] {
  return roundedWire(points, r, steps, hops, sharp);
}

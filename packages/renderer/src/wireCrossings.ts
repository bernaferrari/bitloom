import type { Point } from "@signal-foundry/core";
import type { RenderJunction, RenderWire } from "./types";

/** A drawing gap means routes pass without a local connection. It never changes a net. */
export type CrossingGap = Point & { z?: number };
type Segment = {
  wire: RenderWire;
  a: CrossingGap;
  b: CrossingGap;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};
type Box = Pick<Segment, "minX" | "minY" | "maxX" | "maxY">;
type Node = Box & { left?: Node | undefined; right?: Node | undefined; segments?: Segment[] };
export type WireCrossings = {
  gaps: ReadonlyMap<string, readonly CrossingGap[]>;
  /** Diagnostic work count: parallel orthogonal runs are never compared. */
  candidateChecks: number;
};
const EPSILON = 1e-7;
const samePoint = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) < EPSILON && Math.abs(a.y - b.y) < EPSILON;
const overlaps = (a: Box, b: Box) =>
  a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;

/** Static segment BVH, rebuilt for geometry changes rather than animation or camera frames. */
function tree(segments: Segment[]): Node | undefined {
  if (!segments.length) return undefined;
  const box: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const segment of segments) {
    box.minX = Math.min(box.minX, segment.minX);
    box.minY = Math.min(box.minY, segment.minY);
    box.maxX = Math.max(box.maxX, segment.maxX);
    box.maxY = Math.max(box.maxY, segment.maxY);
  }
  if (segments.length <= 8) return { ...box, segments };
  const x = box.maxX - box.minX >= box.maxY - box.minY;
  segments.sort((a, b) =>
    x ? a.minX + a.maxX - b.minX - b.maxX : a.minY + a.maxY - b.minY - b.maxY,
  );
  const middle = Math.floor(segments.length / 2);
  return { ...box, left: tree(segments.slice(0, middle)), right: tree(segments.slice(middle)) };
}
function query(node: Node | undefined, segment: Segment, visit: (other: Segment) => void) {
  if (!node || !overlaps(node, segment)) return;
  if (node.segments) {
    for (const other of node.segments) if (overlaps(segment, other)) visit(other);
  } else {
    query(node.left, segment, visit);
    query(node.right, segment, visit);
  }
}
function intersection(a: Segment, b: Segment): CrossingGap | null {
  const ax = a.b.x - a.a.x,
    ay = a.b.y - a.a.y;
  const bx = b.b.x - b.a.x,
    by = b.b.y - b.a.y;
  const determinant = ax * by - ay * bx;
  // Collinear overlap has no isolated crossing. Do not invent a bridge or a junction.
  if (Math.abs(determinant) < EPSILON) return null;
  const dx = b.a.x - a.a.x,
    dy = b.a.y - a.a.y;
  const t = (dx * by - dy * bx) / determinant;
  const u = (dx * ay - dy * ax) / determinant;
  if (t < -EPSILON || t > 1 + EPSILON || u < -EPSILON || u > 1 + EPSILON) return null;
  const za = (a.a.z ?? 0) + t * ((a.b.z ?? 0) - (a.a.z ?? 0));
  const zb = (b.a.z ?? 0) + u * ((b.b.z ?? 0) - (b.a.z ?? 0));
  if (!Number.isFinite(za) || !Number.isFinite(zb)) return null;
  if ((a.a.z !== undefined || b.a.z !== undefined) && Math.abs(za - zb) > EPSILON) return null;
  return { x: a.a.x + t * ax, y: a.a.y + t * ay, ...(a.a.z !== undefined ? { z: za } : {}) };
}
function endpointAt(wire: RenderWire, point: Point) {
  if (wire.points[0] && samePoint(wire.points[0], point)) return wire.start;
  if (wire.points.at(-1) && samePoint(wire.points.at(-1)!, point)) return wire.end;
  return undefined;
}
function locallyConnected(
  a: RenderWire,
  b: RenderWire,
  point: Point,
  junctions: readonly RenderJunction[],
) {
  const first = endpointAt(a, point),
    second = endpointAt(b, point);
  if (first && second && first.componentId === second.componentId && first.pinId === second.pinId)
    return true;
  // Legacy endpoint nets can still establish a shared terminal, never an interior crossing.
  if (
    a.netId &&
    a.netId === b.netId &&
    !a.start &&
    !a.end &&
    !b.start &&
    !b.end &&
    ((a.points[0] && samePoint(a.points[0], point)) ||
      (a.points.at(-1) && samePoint(a.points.at(-1)!, point))) &&
    ((b.points[0] && samePoint(b.points[0], point)) ||
      (b.points.at(-1) && samePoint(b.points.at(-1)!, point)))
  )
    return true;
  return junctions.some(
    (junction) =>
      samePoint(junction, point) &&
      (junction.wireIds?.includes(a.id) || a.junctionIds?.includes(junction.id)) &&
      (junction.wireIds?.includes(b.id) || b.junctionIds?.includes(junction.id)),
  );
}
function foreground(a: Segment, b: Segment): Segment {
  if (!!a.wire.layerDim !== !!b.wire.layerDim) return a.wire.layerDim ? b : a;
  // Stable across route reversal, saved array order, selection and intersecting elbows.
  return a.wire.id < b.wire.id ? a : b;
}

export function buildWireCrossings(
  wires: readonly RenderWire[],
  junctions: readonly RenderJunction[] = [],
): WireCrossings {
  const horizontal: Segment[] = [],
    vertical: Segment[] = [],
    diagonal: Segment[] = [];
  for (const wire of wires) {
    if (wire.layerHidden) continue;
    for (let i = 1; i < wire.points.length; i++) {
      const a = wire.points[i - 1]!,
        b = wire.points[i]!;
      if (![a.x, a.y, b.x, b.y].every(Number.isFinite) || samePoint(a, b)) continue;
      const segment = {
        wire,
        a,
        b,
        minX: Math.min(a.x, b.x),
        minY: Math.min(a.y, b.y),
        maxX: Math.max(a.x, b.x),
        maxY: Math.max(a.y, b.y),
      };
      (a.y === b.y ? horizontal : a.x === b.x ? vertical : diagonal).push(segment);
    }
  }
  const verticalTree = tree(vertical),
    diagonalTree = tree(diagonal);
  const gaps = new Map<string, CrossingGap[]>(),
    seen = new Set<string>();
  const gapKeys = new Map<string, Set<string>>();
  const junctionCells = new Map<string, RenderJunction[]>();
  for (const junction of junctions) {
    const key = `${Math.floor(junction.x)}:${Math.floor(junction.y)}`;
    const cell = junctionCells.get(key);
    if (cell) cell.push(junction);
    else junctionCells.set(key, [junction]);
  }
  const junctionsAt = (point: Point) => {
    const candidates: RenderJunction[] = [];
    for (let x = Math.floor(point.x - EPSILON); x <= Math.floor(point.x + EPSILON); x++)
      for (let y = Math.floor(point.y - EPSILON); y <= Math.floor(point.y + EPSILON); y++)
        candidates.push(...(junctionCells.get(`${x}:${y}`) ?? []));
    return candidates;
  };
  let candidateChecks = 0;
  const compare = (a: Segment, b: Segment) => {
    if (a.wire.id === b.wire.id) return;
    candidateChecks++;
    const point = intersection(a, b);
    if (!point || locallyConnected(a.wire, b.wire, point, junctionsAt(point))) return;
    const pair = [a.wire.id, b.wire.id].sort();
    const key = JSON.stringify([pair, point.x, point.y, point.z]);
    if (seen.has(key)) return;
    seen.add(key);
    const behind = foreground(a, b) === a ? b : a;
    const pointKey = JSON.stringify([point.x, point.y, point.z]);
    const wireKeys = gapKeys.get(behind.wire.id) ?? new Set<string>();
    if (wireKeys.has(pointKey)) return;
    wireKeys.add(pointKey);
    gapKeys.set(behind.wire.id, wireKeys);
    const existing = gaps.get(behind.wire.id);
    if (existing) existing.push(point);
    else gaps.set(behind.wire.id, [point]);
  };
  for (const segment of horizontal) {
    query(verticalTree, segment, (other) => compare(segment, other));
    query(diagonalTree, segment, (other) => compare(segment, other));
  }
  for (const segment of vertical) query(diagonalTree, segment, (other) => compare(segment, other));
  for (const segment of diagonal)
    query(diagonalTree, segment, (other) => {
      if (segment.wire.id < other.wire.id) compare(segment, other);
    });
  return { gaps, candidateChecks };
}

export class WireCrossingCache {
  private signature = "";
  private crossings: WireCrossings = { gaps: new Map(), candidateChecks: 0 };
  update(wires: readonly RenderWire[], junctions: readonly RenderJunction[] = []): WireCrossings {
    const signature = JSON.stringify([
      wires.map((wire) => [
        wire.id,
        wire.points,
        wire.start,
        wire.end,
        wire.netId,
        wire.junctionIds,
        wire.layerId,
        wire.layerDim,
        wire.layerHidden,
      ]),
      junctions.map((junction) => [junction.id, junction.x, junction.y, junction.wireIds]),
    ]);
    if (signature !== this.signature) {
      this.signature = signature;
      this.crossings = buildWireCrossings(wires, junctions);
    }
    return this.crossings;
  }
}

/** Clip the lower route itself, preserving grids, workplanes, labels and the upper signal. */
export function segmentWithoutCrossings<T extends CrossingGap>(
  a: T,
  b: T,
  gaps: readonly CrossingGap[],
  radius: number,
): [T, T][] {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = Math.hypot(dx, dy);
  if (!length || !gaps.length) return [[a, b]];
  const intervals: [number, number][] = [];
  for (const gap of gaps) {
    if (
      gap.z !== undefined &&
      (Math.abs((a.z ?? 0) - gap.z) > EPSILON || Math.abs((b.z ?? 0) - gap.z) > EPSILON)
    )
      continue;
    const along = ((gap.x - a.x) * dx + (gap.y - a.y) * dy) / length;
    const perpendicular = Math.abs((gap.x - a.x) * dy - (gap.y - a.y) * dx) / length;
    if (perpendicular >= radius) continue;
    const half = Math.sqrt(radius * radius - perpendicular * perpendicular);
    const lo = Math.max(0, (along - half) / length),
      hi = Math.min(1, (along + half) / length);
    if (hi > lo) intervals.push([lo, hi]);
  }
  intervals.sort((first, second) => first[0] - second[0]);
  const point = (t: number): T => ({
    ...a,
    x: a.x + t * dx,
    y: a.y + t * dy,
    ...(a.z !== undefined ? { z: a.z + t * ((b.z ?? a.z) - a.z) } : {}),
  });
  const pieces: [T, T][] = [];
  let position = 0;
  for (const [lo, hi] of intervals) {
    if (lo > position) pieces.push([point(position), point(lo)]);
    position = Math.max(position, hi);
  }
  if (position < 1) pieces.push([point(position), point(1)]);
  return pieces;
}

export function wirePathsWithoutCrossings(
  points: readonly Point[],
  gaps: readonly CrossingGap[],
  radius: number,
): Point[][] {
  if (!gaps.length) return [points.slice()];
  const paths: Point[][] = [];
  for (let i = 1; i < points.length; i++) {
    for (const [a, b] of segmentWithoutCrossings(points[i - 1]!, points[i]!, gaps, radius)) {
      const last = paths.at(-1);
      if (last && samePoint(last.at(-1)!, a)) last.push(b);
      else paths.push([a, b]);
    }
  }
  return paths;
}

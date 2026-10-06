import type { BoardPoint, BoardPadGeometry } from "./boardTypes";

export const BOARD_EPSILON_MM = 1e-7;

export function distance(a: BoardPoint, b: BoardPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function rotate(point: BoardPoint, degrees: number): BoardPoint {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: point.x * Math.cos(radians) - point.y * Math.sin(radians),
    y: point.x * Math.sin(radians) + point.y * Math.cos(radians),
  };
}

export function pointSegmentDistance(point: BoardPoint, a: BoardPoint, b: BoardPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return distance(point, a);
  const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared));
  return distance(point, { x: a.x + t * dx, y: a.y + t * dy });
}

function cross(a: BoardPoint, b: BoardPoint, c: BoardPoint): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

export function segmentsIntersect(a: BoardPoint, b: BoardPoint, c: BoardPoint, d: BoardPoint): boolean {
  const abC = cross(a, b, c);
  const abD = cross(a, b, d);
  const cdA = cross(c, d, a);
  const cdB = cross(c, d, b);
  if (((abC > 0 && abD < 0) || (abC < 0 && abD > 0)) &&
      ((cdA > 0 && cdB < 0) || (cdA < 0 && cdB > 0))) return true;
  return (Math.abs(abC) < BOARD_EPSILON_MM && pointSegmentDistance(c, a, b) < BOARD_EPSILON_MM) ||
    (Math.abs(abD) < BOARD_EPSILON_MM && pointSegmentDistance(d, a, b) < BOARD_EPSILON_MM) ||
    (Math.abs(cdA) < BOARD_EPSILON_MM && pointSegmentDistance(a, c, d) < BOARD_EPSILON_MM) ||
    (Math.abs(cdB) < BOARD_EPSILON_MM && pointSegmentDistance(b, c, d) < BOARD_EPSILON_MM);
}

export function segmentDistance(a: BoardPoint, b: BoardPoint, c: BoardPoint, d: BoardPoint): number {
  if (segmentsIntersect(a, b, c, d)) return 0;
  return Math.min(pointSegmentDistance(a, c, d), pointSegmentDistance(b, c, d),
    pointSegmentDistance(c, a, b), pointSegmentDistance(d, a, b));
}

export function polygonEdges(points: readonly BoardPoint[]): readonly (readonly [BoardPoint, BoardPoint])[] {
  return points.map((point, index) => [point, points[(index + 1) % points.length]!] as const);
}

export function pointInPolygon(point: BoardPoint, polygon: readonly BoardPoint[]): boolean {
  let inside = false;
  for (const [a, b] of polygonEdges(polygon)) {
    if (pointSegmentDistance(point, a, b) < BOARD_EPSILON_MM) return true;
    if ((a.y > point.y) !== (b.y > point.y) &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function padPolygon(pad: BoardPadGeometry): readonly BoardPoint[] {
  return [
    { x: -pad.sizeMm.x / 2, y: -pad.sizeMm.y / 2 },
    { x: pad.sizeMm.x / 2, y: -pad.sizeMm.y / 2 },
    { x: pad.sizeMm.x / 2, y: pad.sizeMm.y / 2 },
    { x: -pad.sizeMm.x / 2, y: pad.sizeMm.y / 2 },
  ].map((point) => {
    const rotated = rotate(point, pad.rotationDeg);
    return { x: pad.positionMm.x + rotated.x, y: pad.positionMm.y + rotated.y };
  });
}

export function simplePolygon(points: readonly BoardPoint[]): boolean {
  const edges = polygonEdges(points);
  let twiceArea = 0;
  for (let i = 0; i < edges.length; i++) {
    const [a, b] = edges[i]!;
    if (distance(a, b) < BOARD_EPSILON_MM) return false;
    twiceArea += a.x * b.y - b.x * a.y;
    for (let j = i + 1; j < edges.length; j++) {
      if (j === i + 1 || (i === 0 && j === edges.length - 1)) continue;
      const [c, d] = edges[j]!;
      if (segmentsIntersect(a, b, c, d)) return false;
    }
  }
  return Number.isFinite(twiceArea) && Math.abs(twiceArea) > BOARD_EPSILON_MM;
}

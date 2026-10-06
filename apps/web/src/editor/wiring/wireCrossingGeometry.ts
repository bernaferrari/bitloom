import { routePoints, type RoutePoint } from "./routedPath";

const EPSILON = 0.000001;
export const sameCrossingPoint = (a: RoutePoint, b: RoutePoint): boolean =>
  Math.hypot(a.x - b.x, a.y - b.y) <= EPSILON;

const cross = (a: RoutePoint, b: RoutePoint): number => a.x * b.y - a.y * b.x;
const subtract = (a: RoutePoint, b: RoutePoint): RoutePoint => ({ x: a.x - b.x, y: a.y - b.y });

/** Distinct intersections of persisted routes. An overlap has no single join point. */
export function crossingPoints(
  left: readonly number[],
  right: readonly number[],
): Readonly<{ points: readonly RoutePoint[]; overlap: boolean }> {
  if (
    left.length % 2 ||
    right.length % 2 ||
    !left.every(Number.isFinite) ||
    !right.every(Number.isFinite)
  )
    return { points: [], overlap: false };
  const a = routePoints(left);
  const b = routePoints(right);
  const points: RoutePoint[] = [];
  let overlap = false;
  for (let i = 1; i < a.length; i++) {
    for (let j = 1; j < b.length; j++) {
      const start = a[i - 1]!;
      const other = b[j - 1]!;
      const delta = subtract(a[i]!, start);
      const otherDelta = subtract(b[j]!, other);
      const offset = subtract(other, start);
      const denominator = cross(delta, otherDelta);
      if (
        Math.hypot(delta.x, delta.y) <= EPSILON ||
        Math.hypot(otherDelta.x, otherDelta.y) <= EPSILON
      )
        continue;
      if (Math.abs(denominator) <= EPSILON) {
        if (Math.abs(cross(offset, delta)) > EPSILON) continue;
        const axis = Math.abs(delta.x) > Math.abs(delta.y) ? "x" : "y";
        const low = Math.max(
          Math.min(start[axis], a[i]![axis]),
          Math.min(other[axis], b[j]![axis]),
        );
        const high = Math.min(
          Math.max(start[axis], a[i]![axis]),
          Math.max(other[axis], b[j]![axis]),
        );
        if (high - low > EPSILON) overlap = true;
        continue;
      }
      const t = cross(offset, otherDelta) / denominator;
      const u = cross(offset, delta) / denominator;
      if (t < -EPSILON || t > 1 + EPSILON || u < -EPSILON || u > 1 + EPSILON) continue;
      const point = { x: start.x + delta.x * t, y: start.y + delta.y * t };
      if (!points.some((previous) => sameCrossingPoint(previous, point))) points.push(point);
    }
  }
  return { points, overlap };
}

export function isRouteTerminal(points: readonly number[], point: RoutePoint): boolean {
  const route = routePoints(points);
  return (
    !!route.length &&
    (sameCrossingPoint(route[0]!, point) || sameCrossingPoint(route.at(-1)!, point))
  );
}

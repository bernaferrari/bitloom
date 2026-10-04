export type RoutePoint = Readonly<{ x: number; y: number }>;

export function routePoints(points: readonly number[]): RoutePoint[] {
  const route: RoutePoint[] = [];
  for (let i = 0; i + 1 < points.length; i += 2) route.push({ x: points[i]!, y: points[i + 1]! });
  return route;
}

/** Half the travelled distance stays on routed copper, including asymmetric bends. */
export function routedMidpoint(points: readonly number[]): RoutePoint | null {
  const route = routePoints(points);
  if (route.length < 2) return null;
  const lengths = route
    .slice(1)
    .map((point, i) => Math.hypot(point.x - route[i]!.x, point.y - route[i]!.y));
  let remaining = lengths.reduce((sum, length) => sum + length, 0) / 2;
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i]!;
    if (remaining <= length) {
      const a = route[i]!;
      const b = route[i + 1]!;
      const ratio = length ? remaining / length : 0;
      return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio };
    }
    remaining -= length;
  }
  return route.at(-1)!;
}

export function closestRoutePoint(
  route: readonly RoutePoint[],
  point: RoutePoint,
): { point: RoutePoint; segment: number; distance: number } | null {
  let closest: ReturnType<typeof closestRoutePoint> = null;
  for (let i = 0; i + 1 < route.length; i++) {
    const a = route[i]!;
    const b = route[i + 1]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    const ratio = lengthSquared
      ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared))
      : 0;
    const candidate = { x: a.x + dx * ratio, y: a.y + dy * ratio };
    const distance = Math.hypot(candidate.x - point.x, candidate.y - point.y);
    if (!closest || distance < closest.distance)
      closest = { point: candidate, segment: i, distance };
  }
  return closest;
}

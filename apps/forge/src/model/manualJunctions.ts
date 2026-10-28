import type { Vec } from "./types";

/** Manual branches need the same junction dots as automatically planned trunks. */
export function manualJunctions(requests: readonly { id: string; src: string; via?: unknown }[], routes: ReadonlyMap<string, Vec[]>) {
  const sources = new Set(requests.filter((request) => Array.isArray(request.via) && request.via.length).map((request) => request.src));
  const groups = new Map<string, { id: string; pts: Vec[]; manual: boolean }[]>();
  for (const request of requests) {
    if (!sources.has(request.src)) continue;
    const pts = routes.get(request.id);
    if (!pts) continue;
    const group = groups.get(request.src) ?? [];
    group.push({ id: request.id, pts, manual: Array.isArray(request.via) && !!request.via.length });
    groups.set(request.src, group);
  }
  const result: { x: number; y: number; wire: string }[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const seen = new Set<string>();
    for (const route of group.filter((route) => route.manual)) for (const point of route.pts.slice(1, -1)) {
      const key = `${point.x}:${point.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const directions = new Set<string>();
      for (const sibling of group) for (let i = 1; i < sibling.pts.length; i++) {
        const a = sibling.pts[i - 1]!, b = sibling.pts[i]!;
        if (a.y === b.y && point.y === a.y && point.x >= Math.min(a.x, b.x) && point.x <= Math.max(a.x, b.x)) {
          if (point.x > Math.min(a.x, b.x)) directions.add("left");
          if (point.x < Math.max(a.x, b.x)) directions.add("right");
        }
        if (a.x === b.x && point.x === a.x && point.y >= Math.min(a.y, b.y) && point.y <= Math.max(a.y, b.y)) {
          if (point.y > Math.min(a.y, b.y)) directions.add("up");
          if (point.y < Math.max(a.y, b.y)) directions.add("down");
        }
      }
      if (directions.size >= 3) result.push({ ...point, wire: route.id });
    }
  }
  return result;
}

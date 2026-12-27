import type { RoutePlan } from "./plan";

/** Stable across floating-point noise on imported tracks. */
export const nodeKey = (x: number, y: number) => `${Math.round(x * 100)},${Math.round(y * 100)}`;

// A signal's routes run from driver to sink. Rounding each turn where
// they part naturally draws either a slip lane or a two-way fork. Keep
// a conventional junction if there isn't one unambiguous incoming direction.
export function classifyJunctions(plan: RoutePlan) {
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

import type { Scene } from "./scene";

// Count a shared trunk once, even if several consumers follow it for different distances.
export function wiringStats(scene: Scene) {
  const lines = new Map<string, [number, number][]>();
  for (const { wire, pts } of scene.wires) {
    const source = JSON.stringify([wire.from.part, wire.from.pin]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]!,
        b = pts[i]!;
      const horizontal = a.y === b.y;
      const key = source + (horizontal ? "y" + a.y : "x" + a.x);
      const ranges = lines.get(key) ?? [];
      const axis = horizontal ? "x" : "y";
      ranges.push([Math.min(a[axis], b[axis]), Math.max(a[axis], b[axis])]);
      lines.set(key, ranges);
    }
  }
  let length = 0;
  for (const ranges of lines.values()) {
    let end = -Infinity;
    for (const [a, b] of ranges.sort((l, r) => l[0] - r[0])) {
      length += Math.max(0, b - Math.max(a, end));
      end = Math.max(b, end);
    }
  }
  const crossings = new Set(scene.plan?.hops.map((h) => h.x + "," + h.y)).size;
  return { length: Math.round(length), crossings };
}

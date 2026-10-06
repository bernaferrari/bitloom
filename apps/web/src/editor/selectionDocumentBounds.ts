import type { YComponent, YWire } from "@signal-foundry/collab";
import { selectionBoundsOf } from "./selection/geometry";

export function selectionDocumentBounds(ids: readonly string[], components: readonly YComponent[],
  wireIds: readonly string[], wires: readonly YWire[], size: (component: YComponent) => { w: number; h: number }) {
  const parts = ids.length ? selectionBoundsOf(ids, components, size) : null;
  let minX = parts?.x ?? Infinity, minY = parts?.y ?? Infinity;
  let maxX = parts ? parts.x + parts.w : -Infinity, maxY = parts ? parts.y + parts.h : -Infinity;
  const selected = new Set(wireIds);
  for (const wire of wires) {
    if (!selected.has(String(wire.id))) continue;
    for (let i = 0; i + 1 < wire.points.length; i += 2) {
      const x = wire.points[i]!, y = wire.points[i + 1]!;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
  }
  return Number.isFinite(minX) ? { x: minX, y: minY, w: maxX - minX, h: maxY - minY } : null;
}

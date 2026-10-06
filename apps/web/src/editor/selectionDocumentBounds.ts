import type { YComponent, YWire } from "@signal-foundry/collab";
import { selectionBoundsOf } from "./selection/geometry";

export function selectionDocumentBounds(ids: readonly string[], components: readonly YComponent[],
  wireIds: readonly string[], wires: readonly YWire[], size: (component: YComponent) => { w: number; h: number }) {
  const parts = ids.length ? selectionBoundsOf(ids, components, size) : null;
  const points = wires.filter((wire) => wireIds.includes(String(wire.id))).flatMap((wire) => {
    const result: { x: number; y: number }[] = [];
    for (let i = 0; i + 1 < wire.points.length; i += 2) if (Number.isFinite(wire.points[i]) && Number.isFinite(wire.points[i + 1])) result.push({ x: wire.points[i]!, y: wire.points[i + 1]! });
    return result;
  });
  if (parts) points.push({ x: parts.x, y: parts.y }, { x: parts.x + parts.w, y: parts.y + parts.h });
  if (!points.length) return null;
  const minX = Math.min(...points.map((point) => point.x)), minY = Math.min(...points.map((point) => point.y));
  return { x: minX, y: minY, w: Math.max(...points.map((point) => point.x)) - minX, h: Math.max(...points.map((point) => point.y)) - minY };
}

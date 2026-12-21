import { G, type Vec } from "../model/types";
// Geometry only. The canvas can keep its net values and paint state separate.
interface DirectionScene {
  wireById: ReadonlyMap<string, { pts: readonly Vec[] }>;
  hops: readonly Vec[];
  junctions: readonly Vec[];
}

export interface DirectionMark extends Vec {
  angle: number;
  wire: string;
  active: boolean;
}

// Follow the driver's point order, including on feedback paths. A trace gets
// one hint per wire. Only the wire under inspection gets a repeated cadence.
export function wireDirections(
  scene: DirectionScene,
  zoom: number,
  active: readonly string[],
  trace: Iterable<string> = [],
) {
  const scale = G * zoom;
  const marks: DirectionMark[] = [];
  const visited = new Set<string>();
  function mark(wire: string, selected: boolean) {
    if (visited.has(wire) || marks.length >= 64) return;
    visited.add(wire);
    const points = scene.wireById.get(wire)?.pts;
    if (!points) return;
    const runs = points
      .slice(1)
      .map((b, i) => {
        const a = points[i]!,
          dx = b.x - a.x,
          dy = b.y - a.y;
        return { a, dx, dy, length: Math.hypot(dx, dy) * scale };
      })
      .sort((a, b) => b.length - a.length);
    let placed = 0;
    for (const { a, dx, dy, length } of runs) {
      if (length < (selected ? 36 : 42)) break;
      const count = selected ? Math.min(12, Math.ceil(length / 175)) : 1;
      for (let i = 0; i < count; i++) {
        // Allow a small slide along the track to miss a junction or crossover.
        const center = count === 1 && length > 120 ? length * 0.76 : (length * (i + 0.5)) / count;
        for (const offset of [0, 14, -14, 28, -28]) {
          const along = center + offset;
          if (along < 16 || length - along < 16) continue;
          const x = a.x + (dx * along) / length,
            y = a.y + (dy * along) / length;
          const near = (p: Vec) => Math.abs(p.x - x) * scale < 10 && Math.abs(p.y - y) * scale < 10;
          // Leave room for the two shoulders where a selected track dives under a wire.
          const atCrossing = (p: Vec) =>
            Math.abs(p.x - x) * scale < 10 &&
            Math.abs(p.y - y) * scale < (selected && dy ? 19 : 10);
          if (scene.junctions.some(near) || scene.hops.some(atCrossing)) continue;
          // Overlaid branches of one net should read as a single track.
          if (
            marks.some(
              (m) =>
                Math.abs((m.x - x) * scale) < (dx ? 58 : 6) &&
                Math.abs((m.y - y) * scale) < (dy ? 58 : 6),
            )
          )
            continue;
          marks.push({ wire, x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI, active: selected });
          placed++;
          break;
        }
        if (placed >= (selected ? 12 : 1)) return;
      }
    }
  }
  for (const id of active) mark(id, true);
  for (const id of trace) {
    if (marks.length >= 64) break;
    mark(id, false);
  }
  return marks;
}

type Point = { x: number; y: number };

/** Keep a straight, outward lead between a terminal and its first corner. */
export function terminalLead(points: Point[], normal: Point, atEnd = false): Point[] {
  if (points.length < 2) return points;
  const route = atEnd ? [...points].reverse() : [...points];
  const start = route[0]!;
  const next = route[1]!;
  const dx = next.x - start.x;
  const dy = next.y - start.y;
  if (dx * normal.y === dy * normal.x && dx * normal.x + dy * normal.y >= 16) return points;
  const lead = { x: start.x + normal.x * 20, y: start.y + normal.y * 20 };
  const bend = normal.x ? { x: lead.x, y: next.y } : { x: next.x, y: lead.y };
  const result = [start, lead, bend, ...route.slice(1)].filter(
    (p, i, all) => i === 0 || p.x !== all[i - 1]!.x || p.y !== all[i - 1]!.y,
  );
  return atEnd ? result.reverse() : result;
}

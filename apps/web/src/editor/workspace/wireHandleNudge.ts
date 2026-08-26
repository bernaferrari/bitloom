export type WireHandlePoint = Readonly<{ x: number; y: number }>;

export type WireHandleNudge = Readonly<{
  x: number;
  y: number;
  points: readonly WireHandlePoint[];
  segmentIndex: number;
}>;

export function wireHandleNudgeTarget(
  handle: WireHandleNudge,
  key: string,
  delta: number,
): WireHandlePoint | null {
  const start = handle.points[handle.segmentIndex];
  const end = handle.points[handle.segmentIndex + 1];
  if (!start || !end) return null;
  const horizontal = Math.abs(end.x - start.x) >= Math.abs(end.y - start.y);
  if (horizontal) {
    if (key === "ArrowUp") return { x: handle.x, y: handle.y - delta };
    if (key === "ArrowDown") return { x: handle.x, y: handle.y + delta };
    return null;
  }
  if (key === "ArrowLeft") return { x: handle.x - delta, y: handle.y };
  if (key === "ArrowRight") return { x: handle.x + delta, y: handle.y };
  return null;
}

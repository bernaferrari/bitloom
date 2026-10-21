import type { Vec } from "../model/types";

/** One screen-space radius for both ends of a connection, independent of camera zoom or tilt. */
export const PORT_ACQUISITION_PX = 22;

/** Nearest visible port wins, including invalid ports so the preview can explain the mismatch. */
export function acquirePort<T>(ports: readonly T[], cursor: Vec, project: (port: T) => Vec | null, radius = PORT_ACQUISITION_PX, accept?: (port: T) => boolean): T | null {
  let best: T | null = null;
  let distance = radius * radius;
  for (const port of ports) {
    if (accept && !accept(port)) continue;
    const point = project(port);
    if (!point) continue;
    const d = (point.x - cursor.x) ** 2 + (point.y - cursor.y) ** 2;
    if (d < distance) { best = port; distance = d; }
  }
  return best;
}

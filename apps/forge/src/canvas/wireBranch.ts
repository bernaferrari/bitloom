import { routeWire, type PlacedPin } from "../model/geometry";
import type { Vec } from "../model/types";
import { pickSegment, type WireInfo } from "./scene";

/** Branch at the visible route, retaining its bends back to the driver. */
export function wireBranchAt(wire: Pick<WireInfo, "pts">, pointer: Vec) {
  const index = pickSegment(wire, pointer);
  const a = wire.pts[index], b = wire.pts[index + 1];
  if (!a || !b) return null;
  const dx = b.x - a.x, dy = b.y - a.y;
  const length2 = dx * dx + dy * dy;
  if (!length2) return null;
  const t = Math.max(0, Math.min(1, ((pointer.x - a.x) * dx + (pointer.y - a.y) * dy) / length2));
  const point = { x: a.x + t * dx, y: a.y + t * dy };
  if (dx === 0) point.y = Math.max(Math.min(a.y, b.y), Math.min(Math.max(a.y, b.y), Math.round(point.y)));
  if (dy === 0) point.x = Math.max(Math.min(a.x, b.x), Math.min(Math.max(a.x, b.x), Math.round(point.x)));
  return { point, horizontal: dy === 0, via: [...wire.pts.slice(1, index + 1), point] };
}

/** Complete the branch with a perpendicular departure and a forward-facing pin entrance. */
export function wireBranchLeg(branch: NonNullable<ReturnType<typeof wireBranchAt>>, target: Pick<PlacedPin, "pos" | "dir">) {
  const dir = branch.horizontal ? { x: 0, y: Math.sign(target.pos.y - branch.point.y) || -1 } : { x: Math.sign(target.pos.x - branch.point.x) || 1, y: 0 };
  return routeWire(branch.point, dir, target.pos, target.dir);
}

export function wireBranchVia(branch: NonNullable<ReturnType<typeof wireBranchAt>>, target: Pick<PlacedPin, "pos" | "dir">) {
  const points = [...branch.via, ...wireBranchLeg(branch, target).slice(1, -1)];
  const result: Vec[] = [];
  for (const point of points) {
    const last = result.at(-1), before = result.at(-2);
    if (last && last.x === point.x && last.y === point.y) continue;
    if (before && last && ((before.x === last.x && last.x === point.x) || (before.y === last.y && last.y === point.y))) result.pop();
    result.push(point);
  }
  return result;
}

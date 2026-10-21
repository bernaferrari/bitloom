import type { Vec } from "./types";

export interface WireBody { x: number; y: number; w: number; h: number }

/** A wire may touch a terminal on the boundary, but never traverse the body's interior. */
export function clearsWireBody(points: readonly Vec[], body: WireBody): boolean {
  const eps = 1e-6;
  return points.every((b, i) => {
    if (!i) return true;
    const a = points[i - 1]!;
    if (a.x === b.x) return !(a.x > body.x + eps && a.x < body.x + body.w - eps && Math.max(a.y, b.y) > body.y + eps && Math.min(a.y, b.y) < body.y + body.h - eps);
    if (a.y === b.y) return !(a.y > body.y + eps && a.y < body.y + body.h - eps && Math.max(a.x, b.x) > body.x + eps && Math.min(a.x, b.x) < body.x + body.w - eps);
    return false;
  });
}

/** Shortest of the two perimeter routes, with room for rounded bends outside the gate. */
export function feedbackRoute(a: Vec, da: Vec, b: Vec, db: Vec, body: WireBody): Vec[] {
  const left = body.x - 1, top = body.y - 1, right = body.x + body.w + 1, bottom = body.y + body.h + 1;
  const width = right - left, height = bottom - top, perimeter = 2 * (width + height);
  const exit = (p: Vec, d: Vec) => ({ x: d.x ? d.x > 0 ? right : left : p.x, y: d.y ? d.y > 0 ? bottom : top : p.y });
  const start = exit(a, da), end = exit(b, db);
  const position = (p: Vec) => p.y === top ? p.x - left : p.x === right ? width + p.y - top : p.y === bottom ? width + height + right - p.x : perimeter - (p.y - top);
  const corners = [
    { distance: 0, point: { x: left, y: top } },
    { distance: width, point: { x: right, y: top } },
    { distance: width + height, point: { x: right, y: bottom } },
    { distance: 2 * width + height, point: { x: left, y: bottom } },
  ];
  const clockwise = (from: Vec, to: Vec) => {
    const lo = position(from), hi = position(to) + (position(to) < lo ? perimeter : 0);
    const between = [...corners, ...corners.map(corner => ({ ...corner, distance: corner.distance + perimeter }))]
      .filter(corner => corner.distance > lo && corner.distance < hi).sort((x, y) => x.distance - y.distance);
    return { distance: hi - lo, points: [from, ...between.map(corner => corner.point), to] };
  };
  const forward = clockwise(start, end), reverse = clockwise(end, start);
  const points = [a, ...(forward.distance <= reverse.distance ? forward.points : reverse.points.reverse()), b];
  const result: Vec[] = [];
  for (const point of points) {
    const previous = result.at(-1);
    if (previous?.x === point.x && previous.y === point.y) continue;
    const before = result.at(-2);
    if (before && previous && ((before.x === previous.x && previous.x === point.x) || (before.y === previous.y && previous.y === point.y))) result.pop();
    result.push(point);
  }
  return result;
}

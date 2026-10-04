import type { YJunction, YWire } from "@signal-foundry/collab";
import { closestRoutePoint, routePoints, type RoutePoint } from "../wiring/routedPath";
import { moveTerminal, type ConnectedWireUpdate } from "./connectedMovement";

function pinLink(pin: RoutePoint, target: RoutePoint, neighbor: RoutePoint): RoutePoint[] {
  return [
    pin,
    pin.y === neighbor.y ? { x: target.x, y: pin.y } : { x: pin.x, y: target.y },
    target,
  ];
}

function anchoredRoute(wire: YWire, junctions: readonly YJunction[]): RoutePoint[] {
  const route = routePoints(wire.points);
  return route.flatMap((a, i) => {
    const b = route[i + 1];
    if (!b) return [a];
    const between = junctions
      .flatMap((junction) => {
        if (!junction.wireIds.includes(wire.id) && !wire.junctionIds?.includes(junction.id))
          return [];
        const hit = closestRoutePoint([a, b], junction);
        if (
          !hit ||
          hit.distance > 0.01 ||
          (hit.point.x === a.x && hit.point.y === a.y) ||
          (hit.point.x === b.x && hit.point.y === b.y)
        )
          return [];
        return [hit.point];
      })
      .sort(
        (left, right) =>
          Math.hypot(left.x - a.x, left.y - a.y) - Math.hypot(right.x - a.x, right.y - a.y),
      );
    return [a, ...between];
  });
}

/** Stretch each side of a junction while retaining component pins and other junctions. */
export function planJunctionMovement(
  junction: YJunction,
  target: RoutePoint,
  wires: readonly YWire[],
  junctions: readonly YJunction[],
): ConnectedWireUpdate[] {
  if (junction.x === target.x && junction.y === target.y) return [];
  const anchors = new Set(
    junctions.filter((j) => j.id !== junction.id).map((j) => `${j.x},${j.y}`),
  );
  for (const wire of wires) {
    const route = routePoints(wire.points);
    for (const endpoint of [route[0], route.at(-1)])
      if (endpoint) anchors.add(`${endpoint.x},${endpoint.y}`);
  }
  return wires.flatMap((wire) => {
    if (!junction.wireIds.includes(wire.id) && !wire.junctionIds?.includes(junction.id)) return [];
    const route = anchoredRoute(wire, junctions);
    const hit = closestRoutePoint(route, junction);
    if (!hit) return [];
    const split = hit.segment + 1;
    const left = [...route.slice(0, split), hit.point];
    const right = [hit.point, ...route.slice(split)];
    const dedupe = (points: RoutePoint[]) =>
      points.filter((p, i) => !i || p.x !== points[i - 1]!.x || p.y !== points[i - 1]!.y);
    let before = dedupe(left);
    let after = dedupe(right);
    // A junction coincident with a declared pin must retain that pin connection.
    if (before.length === 1 && wire.start) before = pinLink(before[0]!, target, route[1]!);
    else before = before.length > 1 ? moveTerminal(before, target, true, anchors) : [target];
    if (after.length === 1 && wire.end)
      after = pinLink(after[0]!, target, route[route.length - 2]!).reverse();
    else after = after.length > 1 ? moveTerminal(after, target, false, anchors) : [target];
    const points = dedupe([...before, ...after.slice(1)]);
    return [{ id: wire.id, fields: { points } }];
  });
}

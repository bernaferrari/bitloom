import type { YComponent, YJunction, YWire, WireEndpoint } from "@signal-foundry/collab";
import type { WireId } from "@signal-foundry/core";
import { componentWorldPins, type GeometryCircuitLibrary } from "./componentGeometry";
import { terminalLead } from "../wiring/terminalLead";

type Point = { x: number; y: number };

/** Preserve the route's interior while stretching the terminal segment. */
export function moveTerminal(
  points: Point[],
  target: Point,
  atEnd: boolean,
  anchors: ReadonlySet<string>,
): Point[] {
  const route = atEnd ? [...points].reverse() : [...points];
  const old = route[0]!;
  const next = route[1]!;
  route[0] = target;
  if (route.length === 2) {
    if (target.x !== next.x && target.y !== next.y) {
      const x = (target.x + next.x) / 2;
      route.splice(1, 0, { x, y: target.y }, { x, y: next.y });
    }
  } else if (anchors.has(`${next.x},${next.y}`)) {
    route.splice(1, 0, old.y === next.y ? { x: target.x, y: next.y } : { x: next.x, y: target.y });
  } else if (old.y === next.y) {
    route[1] = { x: next.x, y: target.y };
  } else if (old.x === next.x) {
    route[1] = { x: target.x, y: next.y };
  } else {
    route.splice(1, 0, { x: next.x, y: target.y });
  }
  return atEnd ? route.reverse() : route;
}

export type ConnectedWireUpdate = Readonly<{
  id: WireId;
  fields: { points: Point[]; start?: WireEndpoint; end?: WireEndpoint };
}>;

/** Plan attached copper independently; the command adapter owns document writes. */
export function planConnectedComponentUpdate(
  before: YComponent,
  fields: Partial<YComponent>,
  wires: readonly YWire[],
  junctions: readonly YJunction[],
  library: GeometryCircuitLibrary,
): ConnectedWireUpdate[] {
  if (
    !["x", "y", "rotation", "variant", "code", "refCircuitId", "typeId"].some(
      (key) => key in fields,
    )
  ) {
    return [];
  }
  const after = { ...before, ...fields };
  const oldPins = componentWorldPins(before, library);
  const newPins = componentWorldPins(after, library);
  const anchors = new Set(junctions.map((junction) => `${junction.x},${junction.y}`));
  for (const wire of wires) {
    const p = wire.points;
    if (p.length >= 4) {
      anchors.add(`${p[0]},${p[1]}`);
      anchors.add(`${p[p.length - 2]},${p[p.length - 1]}`);
    }
  }
  const updates: ConnectedWireUpdate[] = [];
  for (const wire of wires) {
    if (wire.points.length < 4) continue;
    let points: Point[] = [];
    for (let i = 0; i < wire.points.length; i += 2)
      points.push({ x: wire.points[i]!, y: wire.points[i + 1]! });
    const endpoints: { start?: WireEndpoint; end?: WireEndpoint } = {};
    let changed = false;
    for (const side of ["start", "end"] as const) {
      const endpoint = wire[side];
      const point = side === "start" ? points[0]! : points[points.length - 1]!;
      const pin = endpoint
        ? endpoint.componentId === before.id
          ? oldPins.find((pin) => pin.id === endpoint.pinId)
          : undefined
        : (wire.layerId ?? "L0") === (before.layerId ?? "L0")
          ? oldPins.find(
              (pin) => Math.abs(pin.x - point.x) < 0.01 && Math.abs(pin.y - point.y) < 0.01,
            )
          : undefined;
      const target = pin && newPins.find((candidate) => candidate.id === pin.id);
      if (!pin || !target || (pin.x === target.x && pin.y === target.y)) continue;
      points = moveTerminal(points, target, side === "end", anchors);
      points = terminalLead(points, target.normal, side === "end");
      points = points.filter((point, index, route) => {
        if (index === 0 || index === route.length - 1 || anchors.has(`${point.x},${point.y}`))
          return true;
        const previous = route[index - 1]!;
        const next = route[index + 1]!;
        return !(
          (previous.x === point.x && point.x === next.x) ||
          (previous.y === point.y && point.y === next.y)
        );
      });
      endpoints[side] = endpoint ?? {
        componentId: before.id,
        pinId: pin.id,
        role: pin.dir === "out" ? "source" : pin.dir === "in" ? "target" : "inout",
      };
      changed = true;
    }
    if (changed) updates.push({ id: wire.id, fields: { points, ...endpoints } });
  }
  return updates;
}

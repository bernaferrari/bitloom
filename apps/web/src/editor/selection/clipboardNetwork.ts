import type { ClipboardJunction, ClipboardWire } from "./clipboardTypes";
import { routePoints, type RoutePoint } from "../wiring/routedPath";

/** Copy complete selected branches without importing wires to unselected components. */
export function clipboardNetwork(
  wires: readonly ClipboardWire[],
  junctions: readonly ClipboardJunction[],
  selectedPin: (point: RoutePoint, componentId?: string) => boolean,
  threshold: number,
): { wires: ClipboardWire[]; junctions: ClipboardJunction[] } {
  const attached = (wire: ClipboardWire) =>
    junctions.filter(
      (j) => j.wireIds.includes(wire.id) || wire.junctionIds?.some((id) => id === j.id),
    );
  const candidates = wires.filter((wire) => {
    const route = routePoints(wire.points);
    if (route.length < 2) return false;
    const joins = attached(wire);
    return (["start", "end"] as const).every((side) => {
      const point = side === "start" ? route[0]! : route.at(-1)!;
      if (wire[side]) return selectedPin(point, wire[side].componentId);
      return (
        selectedPin(point) ||
        joins.some((j) => Math.hypot(point.x - j.x, point.y - j.y) <= threshold)
      );
    });
  });
  const parents = new Map(candidates.map((wire) => [wire.id, wire.id]));
  const root = (id: string): string => {
    const parent = parents.get(id)!;
    if (parent === id) return id;
    const ancestor = root(parent);
    parents.set(id, ancestor);
    return ancestor;
  };
  for (const junction of junctions) {
    const ids = candidates
      .filter((wire) => attached(wire).some((j) => j.id === junction.id))
      .map((wire) => wire.id);
    for (const id of ids.slice(1)) parents.set(root(id), root(ids[0]!));
  }
  const terminals = new Map<string, Set<string>>();
  for (const wire of candidates) {
    const route = routePoints(wire.points);
    const pins = terminals.get(root(wire.id)) ?? new Set<string>();
    for (const side of ["start", "end"] as const) {
      const point = side === "start" ? route[0]! : route.at(-1)!;
      const endpoint = wire[side];
      if (selectedPin(point, endpoint?.componentId))
        pins.add(endpoint ? `${endpoint.componentId}:${endpoint.pinId}` : `${point.x},${point.y}`);
    }
    terminals.set(root(wire.id), pins);
  }
  const copiedWires = candidates.filter((wire) => (terminals.get(root(wire.id))?.size ?? 0) >= 2);
  const copiedJunctions = junctions.flatMap((junction) => {
    const wireIds = copiedWires
      .filter((wire) => attached(wire).some((j) => j.id === junction.id))
      .map((wire) => wire.id);
    return wireIds.length ? [{ ...junction, wireIds }] : [];
  });
  return { wires: copiedWires, junctions: copiedJunctions };
}

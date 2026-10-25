import type { LogisimCircuit, LogisimPoint } from "./model";
import { externalPortsForComponent } from "./externalPorts";

export type ExternalNetPin = Readonly<{
  componentId: string;
  pinId: string;
  direction: "in" | "out" | "clk";
}>;
export type ExternalTopology =
  | Readonly<{
      ok: true;
      nets: readonly (readonly ExternalNetPin[])[];
    }>
  | Readonly<{ ok: false; componentIds: readonly string[]; reason: string }>;

/** Resolve external connectivity before moving any component into native geometry.
 * T joins connect; a crossing without an endpoint or pin remains separate.
 */
export function externalCircuitTopology(circuit: LogisimCircuit, definitions: readonly LogisimCircuit[] = []): ExternalTopology {
  const placed = circuit.components.map((component) => ({
    component,
    ports: externalPortsForComponent(component, definitions),
  }));
  const unsupported = placed.filter(({ component, ports }) => !ports);
  if (unsupported.length)
    return {
      ok: false,
      componentIds: unsupported.map((item) => item.component.id),
      reason: "Unverified external component appearance",
    };
  if (
    circuit.wires.some(
      (wire) => !wire.from || !wire.to || (wire.from.x !== wire.to.x && wire.from.y !== wire.to.y),
    )
  ) {
    return { ok: false, componentIds: [], reason: "Invalid or non-orthogonal external wire" };
  }
  const key = (point: LogisimPoint) => `${point.x},${point.y}`;
  const points = new Map<string, LogisimPoint>();
  for (const wire of circuit.wires) {
    points.set(key(wire.from!), wire.from!);
    points.set(key(wire.to!), wire.to!);
  }
  for (const item of placed)
    for (const port of item.ports!) points.set(key(port.point), port.point);
  const parents = new Map([...points.keys()].map((key) => [key, key]));
  const root = (key: string): string => {
    let cursor = key;
    while (parents.get(cursor)! !== cursor) cursor = parents.get(cursor)!;
    while (key !== cursor) {
      const next = parents.get(key)!;
      parents.set(key, cursor);
      key = next;
    }
    return cursor;
  };
  const union = (a: string, b: string) => parents.set(root(b), root(a));
  // Index collinear points once. Sparse circuits must not compare every wire
  // against every point; only points along that wire can form a T join.
  const columns = new Map<number, { id: string; position: number }[]>();
  const rows = new Map<number, { id: string; position: number }[]>();
  for (const [id, point] of points) {
    const column = columns.get(point.x) ?? [];
    column.push({ id, position: point.y });
    columns.set(point.x, column);
    const row = rows.get(point.y) ?? [];
    row.push({ id, position: point.x });
    rows.set(point.y, row);
  }
  for (const line of [...columns.values(), ...rows.values()])
    line.sort((a, b) => a.position - b.position);
  for (const wire of circuit.wires) {
    const a = wire.from!;
    const b = wire.to!;
    const vertical = a.x === b.x;
    const line = (vertical ? columns.get(a.x) : rows.get(a.y))!;
    const low = Math.min(vertical ? a.y : a.x, vertical ? b.y : b.x);
    const high = Math.max(vertical ? a.y : a.x, vertical ? b.y : b.x);
    let left = 0;
    let right = line.length;
    while (left < right) {
      const middle = (left + right) >>> 1;
      if (line[middle]!.position < low) left = middle + 1;
      else right = middle;
    }
    for (let index = left; index < line.length && line[index]!.position <= high; index += 1)
      union(key(a), line[index]!.id);
  }
  // Tunnel labels alias nets inside their owning circuit, never across circuit definitions.
  const tunnels = new Map<string, { point: LogisimPoint; width: number }>();
  for (const { component } of placed) if (component.mapping.typeId === "C-TUNNEL") {
    const label = component.label || component.attributes.label;
    if (!label) return { ok: false, componentIds: [component.id], reason: "Tunnel has no label" };
    const width = component.bitWidth ?? 1, previous = tunnels.get(label);
    if (previous && previous.width !== width) return { ok: false, componentIds: [component.id], reason: "Tunnel widths disagree" };
    if (previous) union(key(previous.point), key(component.location!));
    else tunnels.set(label, { point: component.location!, width });
  }
  const nets = new Map<string, ExternalNetPin[]>();
  for (const item of placed)
    for (const port of item.ports!) {
      const netId = root(key(port.point));
      const pins = nets.get(netId) ?? [];
      pins.push({ componentId: item.component.id, pinId: port.id, direction: port.direction });
      nets.set(netId, pins);
    }
  return { ok: true, nets: [...nets.values()] };
}

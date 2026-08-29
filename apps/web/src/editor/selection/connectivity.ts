import type { EditorPoint, SelectableWire } from "./geometry";

export type PinOwner = Readonly<{ id: string; pins: readonly EditorPoint[] }>;
export type SelectionJunction = Readonly<{ wireIds: readonly string[] }>;

function wireEnds(wire: SelectableWire): [EditorPoint, EditorPoint] | null {
  if (wire.points.length < 4) return null;
  return [
    { x: wire.points[0]!, y: wire.points[1]! },
    { x: wire.points[wire.points.length - 2]!, y: wire.points[wire.points.length - 1]! },
  ];
}

function touches(points: readonly EditorPoint[], target: EditorPoint, threshold: number): boolean {
  return points.some((point) => Math.hypot(point.x - target.x, point.y - target.y) <= threshold);
}

export function connectedWireIds(
  componentIds: readonly string[],
  components: readonly PinOwner[],
  wires: readonly SelectableWire[],
  threshold = 10,
  junctions: readonly SelectionJunction[] = [],
): string[] {
  const pins = components
    .filter((component) => componentIds.includes(component.id))
    .flatMap((component) => component.pins);
  const connected = new Set(
    wires
      .filter((wire) => wireEnds(wire)?.some((end) => touches(pins, end, threshold)))
      .map((wire) => wire.id),
  );
  for (const junction of junctions) {
    if (junction.wireIds.some((id) => connected.has(id))) {
      for (const id of junction.wireIds) connected.add(id);
    }
  }
  return wires.filter((wire) => connected.has(wire.id)).map((wire) => wire.id);
}

export function growConnectedSelection(
  componentIds: readonly string[],
  wireIds: readonly string[],
  components: readonly PinOwner[],
  wires: readonly SelectableWire[],
  threshold = 10,
  junctions: readonly SelectionJunction[] = [],
): { componentIds: string[]; wireIds: string[] } {
  const selectedComponents = new Set(componentIds);
  const selectedWires = new Set(wireIds);
  const points = components
    .filter((component) => selectedComponents.has(component.id))
    .flatMap((component) => [...component.pins]);
  for (const wire of wires.filter((entry) => selectedWires.has(entry.id))) {
    const ends = wireEnds(wire);
    if (ends) points.push(...ends);
  }
  for (const wire of wires) {
    const ends = wireEnds(wire);
    if (!ends || !ends.some((end) => touches(points, end, threshold))) continue;
    selectedWires.add(wire.id);
    points.push(...ends);
  }
  for (const junction of junctions) {
    if (junction.wireIds.some((id) => selectedWires.has(id))) {
      for (const id of junction.wireIds) selectedWires.add(id);
    }
  }
  for (const component of components) {
    if (component.pins.some((pin) => touches(points, pin, threshold)))
      selectedComponents.add(component.id);
  }
  return { componentIds: [...selectedComponents], wireIds: [...selectedWires] };
}

export function wireIdAtPoint(
  point: EditorPoint,
  wires: readonly SelectableWire[],
  threshold = 7,
): string | null {
  let closest: string | null = null;
  let closestDistance = threshold;
  for (const wire of wires) {
    for (let index = 0; index + 3 < wire.points.length; index += 2) {
      const start = { x: wire.points[index]!, y: wire.points[index + 1]! };
      const end = { x: wire.points[index + 2]!, y: wire.points[index + 3]! };
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const ratio =
        lengthSquared > 1e-6
          ? Math.max(
              0,
              Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
            )
          : 0;
      const distance = Math.hypot(
        point.x - (start.x + ratio * dx),
        point.y - (start.y + ratio * dy),
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = wire.id;
      }
    }
  }
  return closest;
}

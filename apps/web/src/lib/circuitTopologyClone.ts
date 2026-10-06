import { createComponentId, createJunctionId, createWireId } from "@signal-foundry/core";
import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";

/** Clone a complete graph with independent identities and translated geometry. */
export function cloneCircuitTopology(
  components: readonly YComponent[],
  wires: readonly YWire[],
  junctions: readonly YJunction[],
  origin: { x: number; y: number },
) {
  const componentIds = new Map(
    components.map((component) => [String(component.id), createComponentId()]),
  );
  const wireIds = new Map(wires.map((wire) => [String(wire.id), createWireId()]));
  const members = new Map(
    junctions.map((junction) => [String(junction.id), new Set(junction.wireIds.map(String))]),
  );
  for (const wire of wires)
    for (const id of wire.junctionIds ?? []) {
      const junction = members.get(String(id));
      if (!junction) throw new Error("Missing junction in reusable circuit");
      junction.add(String(wire.id));
    }
  const copiedJunctions: YJunction[] = junctions.map((junction) => ({
    id: createJunctionId(),
    x: junction.x - origin.x,
    y: junction.y - origin.y,
    wireIds: [...members.get(String(junction.id))!].map((id) => {
      const copiedId = wireIds.get(id);
      if (!copiedId) throw new Error("Missing branch in reusable circuit");
      return copiedId;
    }),
  }));
  const copiedWires: YWire[] = wires.map((wire) => {
    const id = wireIds.get(String(wire.id))!;
    const { start, end, junctionIds: _junctionIds, ...metadata } = wire;
    const endpoint = (source: NonNullable<YWire["start"]>) => {
      const componentId = componentIds.get(String(source.componentId));
      if (!componentId) throw new Error("Missing endpoint in reusable circuit");
      return { ...source, componentId };
    };
    const refs = copiedJunctions
      .filter((junction) => junction.wireIds.includes(id))
      .map((junction) => junction.id);
    return {
      ...metadata,
      id,
      points: wire.points.map(
        (coordinate, index) => coordinate - (index % 2 ? origin.y : origin.x),
      ),
      ...(start ? { start: endpoint(start) } : {}),
      ...(end ? { end: endpoint(end) } : {}),
      ...(refs.length ? { junctionIds: refs } : {}),
      ...(wire.busTap ? { busTap: { ...wire.busTap } } : {}),
    };
  });
  const groups = new Map<string, string>();
  return {
    components: components.map((component) => {
      if (component.groupId && !groups.has(component.groupId))
        groups.set(component.groupId, String(createComponentId()));
      return {
        ...component,
        id: componentIds.get(String(component.id))!,
        x: component.x - origin.x,
        y: component.y - origin.y,
        ...(component.groupId ? { groupId: groups.get(component.groupId)! } : {}),
      };
    }),
    wires: copiedWires,
    junctions: copiedJunctions,
  };
}

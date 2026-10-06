import { cloneCircuitTopology } from "./circuitTopologyClone";
import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import {
  componentWorldPins,
  type GeometryCircuitLibrary,
} from "../editor/document/componentGeometry";

export class FoldTopologyError extends Error {
  constructor(readonly reason: "shared-junction" | "incomplete-junction" | "ambiguous-terminal") {
    super(reason);
    this.name = "FoldTopologyError";
  }
}

/** Copy the saved electrical graph. Interior route intersections never establish membership. */
export function prepareFoldTopology(
  components: readonly YComponent[],
  wires: readonly YWire[],
  junctions: readonly YJunction[],
  selectedIds: readonly string[],
  origin: { x: number; y: number },
  library: GeometryCircuitLibrary,
  options: { resolveLegacyEndpoints?: boolean } = {},
) {
  const selected = new Set(selectedIds);
  const wireById = new Map(wires.map((wire) => [String(wire.id), wire]));
  const parents = new Map(wires.map((wire) => [String(wire.id), String(wire.id)]));
  const root = (id: string): string => {
    let current = id;
    while (parents.get(current) !== current) current = parents.get(current)!;
    return current;
  };
  const union = (a: string, b: string) => {
    if (parents.has(a) && parents.has(b)) parents.set(root(a), root(b));
  };
  const pins = components.flatMap((component) =>
    componentWorldPins(component, library).map((pin) => ({
      ...pin,
      componentId: String(component.id),
      floor: component.layerId ?? "L0",
      via: component.typeId === "C-VIA",
    })),
  );
  const anchors = new Map<string, string[]>();
  const resolvedLegacy = new Map<string, YWire>();
  const ambiguousLegacy = new Set<string>();
  const terminals = new Map<string, string>();
  for (const wire of wires) {
    const id = String(wire.id);
    const attached: string[] = [];
    const keys: string[] = [];
    if (wire.start || wire.end) {
      for (const endpoint of [wire.start, wire.end]) {
        if (!endpoint) continue;
        attached.push(String(endpoint.componentId));
        keys.push(`pin:${endpoint.componentId}:${endpoint.pinId}`);
      }
    } else if (wire.points.length >= 4) {
      const matchedEnds: (typeof pins)[] = [];
      for (const index of [0, wire.points.length - 2]) {
        const x = wire.points[index]!;
        const y = wire.points[index + 1]!;
        keys.push(`point:${wire.layerId ?? "L0"}:${x}:${y}`);
        const matches = pins.filter(
          (pin) =>
            (pin.via || pin.floor === (wire.layerId ?? "L0")) &&
            Math.hypot(pin.x - x, pin.y - y) <= 1,
        );
        matchedEnds.push(matches);
        for (const pin of matches) {
          attached.push(pin.componentId);
          keys.push(`pin:${pin.componentId}:${pin.id}`);
        }
      }
      if (matchedEnds.some((matches) => matches.length > 1)) ambiguousLegacy.add(id);
      // New reusable stamps can safely bind unique legacy terminals to their
      // own copied parts. Ambiguous terminals need a deliberate pin connection.
      if (options.resolveLegacyEndpoints && matchedEnds.every((matches) => matches.length <= 1)) {
        const endpoint = (pin: (typeof pins)[number]) => ({
          componentId: pin.componentId as YComponent["id"],
          pinId: pin.id,
          role:
            pin.dir === "out"
              ? ("source" as const)
              : pin.dir === "in"
                ? ("target" as const)
                : ("inout" as const),
        });
        const start = matchedEnds[0]?.[0];
        const end = matchedEnds[1]?.[0];
        if (start || end)
          resolvedLegacy.set(id, {
            ...wire,
            ...(start ? { start: endpoint(start) } : {}),
            ...(end ? { end: endpoint(end) } : {}),
          });
      }
    }
    anchors.set(id, attached);
    for (const key of keys) {
      const other = terminals.get(key);
      if (other) union(id, other);
      else terminals.set(key, id);
    }
  }
  const junctionMembers = new Map(
    junctions.map((junction) => [String(junction.id), new Set(junction.wireIds.map(String))]),
  );
  for (const wire of wires) {
    for (const id of wire.junctionIds ?? []) junctionMembers.get(String(id))?.add(String(wire.id));
  }
  for (const members of junctionMembers.values()) {
    const ids = [...members].filter((id) => wireById.has(id));
    for (const id of ids.slice(1)) union(ids[0]!, id);
  }
  const selectedRoots = new Set(
    wires
      .filter((wire) => anchors.get(String(wire.id))?.some((id) => selected.has(id)))
      .map((wire) => root(String(wire.id))),
  );
  const externalRoots = new Set(
    wires
      .filter((wire) => anchors.get(String(wire.id))?.some((id) => !selected.has(id)))
      .map((wire) => root(String(wire.id))),
  );
  for (const members of junctionMembers.values()) {
    const relevant = [...members].some((id) => wireById.has(id) && selectedRoots.has(root(id)));
    if (relevant && [...members].some((id) => !wireById.has(id) || externalRoots.has(root(id))))
      throw new FoldTopologyError("shared-junction");
  }
  const internal = wires.filter(
    (wire) =>
      selectedRoots.has(root(String(wire.id))) &&
      !anchors.get(String(wire.id))?.some((id) => !selected.has(id)),
  );
  const internalIds = new Set(internal.map((wire) => String(wire.id)));
  for (const wire of internal) {
    if (options.resolveLegacyEndpoints && ambiguousLegacy.has(String(wire.id)))
      throw new FoldTopologyError("ambiguous-terminal");
    if (wire.junctionIds?.some((id) => !junctionMembers.has(String(id))))
      throw new FoldTopologyError("incomplete-junction");
  }
  const copied = cloneCircuitTopology(
    components.filter((component) => selected.has(String(component.id))),
    internal.map((wire) => resolvedLegacy.get(String(wire.id)) ?? wire),
    junctions.filter((junction) =>
      [...junctionMembers.get(String(junction.id))!].some((id) => internalIds.has(id)),
    ),
    origin,
  );
  return {
    ...copied,
    selectedWireIds: wires
      .filter(
        (wire) =>
          internalIds.has(String(wire.id)) ||
          anchors.get(String(wire.id))?.some((id) => selected.has(id)),
      )
      .map((wire) => String(wire.id)),
  };
}

import type { YComponent, YWire } from "@signal-foundry/collab";
import { getComponentDef } from "@signal-foundry/components";
import type { ComponentId } from "@signal-foundry/core";

export type ObjectTreePin = {
  id: string;
  name: string;
  direction: "in" | "out" | "inout";
  netId: string | null;
  value: string;
};

export type ObjectTreeComponent = {
  id: ComponentId;
  name: string;
  typeId: string;
  hierarchyRef: string | null;
  pins: readonly ObjectTreePin[];
};

export type ObjectTreeNet = {
  id: string;
  name: string;
  value: string;
  connectionCount: number;
  source: "logical" | "wire";
};

export type ObjectTreeModel = {
  hierarchy: readonly string[];
  components: readonly ObjectTreeComponent[];
  nets: readonly ObjectTreeNet[];
};

type ObjectTreeInput = {
  hierarchy: readonly string[];
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
};

export function buildObjectTreeModel(input: ObjectTreeInput): ObjectTreeModel {
  const connectionCounts = new Map<string, number>();
  const components = input.components.map((component) => {
    const definition = getComponentDef(component.typeId);
    const pins = (definition?.pins ?? []).map((pin) => {
      const netId = input.nodeByCompPin[`${component.id}.${pin.id}`] ?? null;
      if (netId) connectionCounts.set(netId, (connectionCounts.get(netId) ?? 0) + 1);
      return {
        id: pin.id,
        name: pin.name,
        direction: pin.direction,
        netId,
        value: netId ? (input.values[netId] ?? "-") : "-",
      } satisfies ObjectTreePin;
    });
    return {
      id: component.id,
      name: component.label || definition?.name || component.typeId.replace(/^C-/, ""),
      typeId: component.typeId,
      hierarchyRef: component.refCircuitId ?? null,
      pins,
    } satisfies ObjectTreeComponent;
  });

  const logicalNets = [...connectionCounts.entries()].map(([id, connectionCount]) => ({
    id,
    name: id,
    value: input.values[id] ?? "-",
    connectionCount,
    source: "logical" as const,
  }));
  const logicalIds = new Set(logicalNets.map((net) => net.id));
  const wireNets = input.wires
    .filter((wire) => !logicalIds.has(String(wire.id)))
    .map((wire, index) => ({
      id: String(wire.id),
      name: wire.label || `Wire ${index + 1}`,
      value: input.values[String(wire.id)] ?? "-",
      connectionCount: Math.floor(wire.points.length / 2),
      source: "wire" as const,
    }));

  return {
    hierarchy: input.hierarchy.length ? [...input.hierarchy] : ["Main"],
    components,
    nets: [...logicalNets, ...wireNets],
  };
}

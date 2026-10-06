import type { YComponent, YWire } from "@signal-foundry/collab";
import { getComponentDef } from "@signal-foundry/components";
import type { ComponentId } from "@signal-foundry/core";
import {
  componentGeometry,
  componentWorldPins,
  type GeometryCircuitLibrary,
} from "../document/componentGeometry";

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
  interfaceUnavailable?: boolean;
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
  circuitLibrary?: GeometryCircuitLibrary | undefined;
};

export function buildObjectTreeModel(input: ObjectTreeInput): ObjectTreeModel {
  const library = input.circuitLibrary ?? {};
  const pinWires = new Map<string, Set<string>>();
  const attach = (key: string, wireId: string) => {
    const wires = pinWires.get(key) ?? new Set<string>();
    wires.add(wireId);
    pinWires.set(key, wires);
  };
  const positionKey = (layer: string, x: number, y: number) => `${layer}:${x}:${y}`;
  const legacyPositions = new Map<string, { key: string; x: number; y: number }[]>();
  if (input.wires.some((wire) => !wire.start || !wire.end)) {
    for (const component of input.components)
      for (const pin of componentWorldPins(component, library)) {
        const key = positionKey(
          component.layerId ?? "L0",
          Math.round(pin.x * 100),
          Math.round(pin.y * 100),
        );
        const pins = legacyPositions.get(key) ?? [];
        pins.push({ key: `${component.id}.${pin.id}`, x: pin.x, y: pin.y });
        legacyPositions.set(key, pins);
      }
  }
  for (const wire of input.wires) {
    for (const [endpoint, offset] of [
      [wire.start, 0],
      [wire.end, wire.points.length - 2],
    ] as const) {
      if (endpoint) {
        attach(`${endpoint.componentId}.${endpoint.pinId}`, String(wire.id));
        continue;
      }
      if (wire.points.length < 4) continue;
      const x = wire.points[offset]!,
        y = wire.points[offset + 1]!;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      // Only missing legacy references use geometry, and only on their own floor.
      for (const dx of [-1, 0, 1])
        for (const dy of [-1, 0, 1])
          for (const pin of legacyPositions.get(
            positionKey(wire.layerId ?? "L0", Math.round(x * 100) + dx, Math.round(y * 100) + dy),
          ) ?? [])
            if (Math.hypot(pin.x - x, pin.y - y) < 0.01) attach(pin.key, String(wire.id));
    }
  }
  const wireNodes = new Map<string, Set<string>>();
  for (const [pin, wires] of pinWires) {
    const alias = input.nodeByCompPin[pin];
    if (!alias) continue;
    for (const wire of wires) {
      const nodes = wireNodes.get(wire) ?? new Set<string>();
      nodes.add(alias);
      wireNodes.set(wire, nodes);
    }
  }
  const connectionCounts = new Map<string, number>();
  const wireConnectionCounts = new Map<string, number>();
  const components = input.components.map((component) => {
    const definition = getComponentDef(component.typeId);
    const pins = componentGeometry(component, library).pins.map((pin) => {
      const key = `${component.id}.${pin.id}`;
      const wires = [...(pinWires.get(key) ?? [])];
      for (const wire of wires)
        wireConnectionCounts.set(wire, (wireConnectionCounts.get(wire) ?? 0) + 1);
      const alias = input.nodeByCompPin[key];
      const nodes = [
        ...(alias ? [alias] : []),
        ...wires.flatMap((wire) => [...(wireNodes.get(wire) ?? [])]),
      ];
      const netId = wires.length ? (nodes[0] ?? wires[0]!) : null;
      if (netId) connectionCounts.set(netId, (connectionCounts.get(netId) ?? 0) + 1);
      return {
        id: pin.id,
        name: pin.name,
        direction: pin.direction,
        netId,
        value:
          nodes.map((node) => input.values[node]).find((value) => value !== undefined) ??
          wires.map((wire) => input.values[wire]).find((value) => value !== undefined) ??
          "-",
      } satisfies ObjectTreePin;
    });
    return {
      id: component.id,
      name: component.label || definition?.name || component.typeId.replace(/^C-/, ""),
      typeId: component.typeId,
      hierarchyRef: component.refCircuitId ?? null,
      ...(component.typeId === "C-SUBCIRCUIT" &&
      component.refCircuitId &&
      !library[component.refCircuitId]
        ? { interfaceUnavailable: true }
        : {}),
      pins,
    } satisfies ObjectTreeComponent;
  });

  const netNames = new Map<string, { name: string; priority: number }>();
  for (const component of components)
    for (const pin of component.pins) {
      if (!pin.netId) continue;
      const priority = pin.direction === "out" ? 1 : pin.direction === "inout" ? 2 : 3;
      const previous = netNames.get(pin.netId);
      if (!previous || priority < previous.priority)
        netNames.set(pin.netId, { name: `${component.name}.${pin.name}`, priority });
    }
  for (const wire of input.wires) {
    if (!wire.label) continue;
    for (const alias of wireNodes.get(String(wire.id)) ?? []) {
      if (netNames.get(alias)?.priority === 0) continue;
      netNames.set(alias, { name: wire.label, priority: 0 });
    }
  }

  const wireIds = new Set(input.wires.map((wire) => String(wire.id)));
  const logicalNets = [...connectionCounts.entries()]
    .filter(([id]) => !wireIds.has(id))
    .map(([id, connectionCount]) => ({
      id,
      name: netNames.get(id)?.name ?? id,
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
      value:
        input.values[String(wire.id)] ??
        [...(wireNodes.get(String(wire.id)) ?? [])]
          .map((node) => input.values[node])
          .find((value) => value !== undefined) ??
        "-",
      connectionCount: wireConnectionCounts.get(String(wire.id)) ?? 0,
      source: "wire" as const,
    }));

  return {
    hierarchy: input.hierarchy.length ? [...input.hierarchy] : ["Main"],
    components,
    nets: [...logicalNets, ...wireNets],
  };
}

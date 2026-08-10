import type { CircuitId, ComponentId, Rotation, WireId } from "@signal-foundry/core";
import type { CircuitDocument } from "@signal-foundry/project-model";
import type { YComponent, YWire } from "@signal-foundry/collab";

export type LiveCircuitSnapshot = {
  circuitId: string;
  name: string;
  components: YComponent[];
  wires: YWire[];
};

export function toProjectCircuit(snapshot: LiveCircuitSnapshot): CircuitDocument {
  return {
    id: snapshot.circuitId as CircuitId,
    name: snapshot.name,
    components: snapshot.components.map((component) => ({
      id: component.id,
      typeId: component.typeId,
      position: { x: component.x, y: component.y },
      rotation: component.rotation,
      properties: {
        label: component.label,
        variant: component.variant ?? "default",
        locked: component.locked ?? false,
        zIndex: component.zIndex ?? 0,
        layerId: component.layerId ?? "L0",
        ...(component.groupId ? { groupId: component.groupId } : {}),
        ...(component.refCircuitId ? { refCircuitId: component.refCircuitId } : {}),
        ...(component.code != null ? { code: component.code } : {}),
        ...(component.inputValue != null ? { inputValue: component.inputValue } : {}),
      },
    })),
    wires: snapshot.wires.map((wire) => ({
      id: wire.id,
      points: wire.points.reduce<Array<{ x: number; y: number }>>((points, coordinate, index) => {
        if (index % 2 === 0) points.push({ x: coordinate, y: wire.points[index + 1] ?? 0 });
        return points;
      }, []),
      properties: {
        ...(wire.label ? { label: wire.label } : {}),
        ...(wire.bitWidth ? { bitWidth: wire.bitWidth } : {}),
        ...(wire.layerId ? { layerId: wire.layerId } : {}),
      },
    })),
  };
}

export function fromProjectCircuit(circuit: CircuitDocument): LiveCircuitSnapshot {
  return {
    circuitId: circuit.id,
    name: circuit.name,
    components: circuit.components.map((component) => ({
      id: component.id as ComponentId,
      typeId: component.typeId,
      x: component.position.x,
      y: component.position.y,
      rotation: component.rotation as Rotation,
      label: String(component.properties.label ?? ""),
      variant: String(component.properties.variant ?? "default"),
      locked: Boolean(component.properties.locked ?? false),
      zIndex: Number(component.properties.zIndex ?? 0),
      layerId: String(component.properties.layerId ?? "L0"),
      ...(component.properties.groupId ? { groupId: String(component.properties.groupId) } : {}),
      ...(component.properties.refCircuitId ? { refCircuitId: String(component.properties.refCircuitId) } : {}),
      ...(component.properties.code != null ? { code: String(component.properties.code) } : {}),
      ...(component.properties.inputValue != null ? { inputValue: String(component.properties.inputValue) } : {}),
    })),
    wires: circuit.wires.map((wire) => ({
      id: wire.id as WireId,
      points: wire.points.flatMap((point) => [point.x, point.y]),
      ...(typeof wire.properties?.label === "string" ? { label: wire.properties.label } : {}),
      ...(typeof wire.properties?.bitWidth === "number" ? { bitWidth: wire.properties.bitWidth } : {}),
      ...(typeof wire.properties?.layerId === "string" ? { layerId: wire.properties.layerId } : {}),
    })),
  };
}

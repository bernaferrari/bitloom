import type { CircuitId, ComponentId, JunctionId, Rotation, WireId } from "@signal-foundry/core";
import { migrateCircuitConnectivity, type CircuitDocument } from "@signal-foundry/project-model";
import type { CircuitLayer, YComponent, YJunction, YWire } from "@signal-foundry/collab";

export type LiveCircuitSnapshot = {
  circuitId: string;
  name: string;
  components: YComponent[];
  wires: YWire[];
  junctions?: YJunction[];
  layers?: CircuitLayer[];
  activeLayerId?: string;
};

export function toProjectCircuit(snapshot: LiveCircuitSnapshot): CircuitDocument {
  const circuit: CircuitDocument = {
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
        ...(wire.start
          ? {
              startComponentId: String(wire.start.componentId),
              startPinId: wire.start.pinId,
              startRole: wire.start.role,
            }
          : {}),
        ...(wire.end
          ? {
              endComponentId: String(wire.end.componentId),
              endPinId: wire.end.pinId,
              endRole: wire.end.role,
            }
          : {}),
        ...(wire.junctionIds?.length ? { junctionIds: wire.junctionIds.join(",") } : {}),
      },
      ...(wire.busTap ? { busTap: { ...wire.busTap } } : {}),
    })),
    ...(snapshot.junctions?.length
      ? {
          junctions: snapshot.junctions.map((junction) => ({
            id: junction.id,
            position: { x: junction.x, y: junction.y },
            wireIds: junction.wireIds,
          })),
        }
      : {}),
    ...(snapshot.layers
      ? { layers: snapshot.layers.map((layer) => ({ ...layer, locked: !!layer.locked })) }
      : {}),
    ...(snapshot.activeLayerId ? { activeLayerId: snapshot.activeLayerId } : {}),
  };
  return migrateCircuitConnectivity(circuit).circuit;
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
      ...(component.properties.refCircuitId
        ? { refCircuitId: String(component.properties.refCircuitId) }
        : {}),
      ...(component.properties.code != null ? { code: String(component.properties.code) } : {}),
      ...(component.properties.inputValue != null
        ? { inputValue: String(component.properties.inputValue) }
        : {}),
    })),
    wires: circuit.wires.map((wire) => ({
      id: wire.id as WireId,
      points: wire.points.flatMap((point) => [point.x, point.y]),
      ...(typeof wire.properties?.label === "string" ? { label: wire.properties.label } : {}),
      ...(typeof wire.properties?.bitWidth === "number"
        ? { bitWidth: wire.properties.bitWidth }
        : {}),
      ...(typeof wire.properties?.layerId === "string" ? { layerId: wire.properties.layerId } : {}),
      ...(wire.start
        ? {
            start: {
              componentId: wire.start.componentId,
              pinId: wire.start.pinId,
              role: wire.start.role,
            },
          }
        : typeof wire.properties?.startComponentId === "string" &&
            typeof wire.properties?.startPinId === "string"
          ? {
              start: {
                componentId: wire.properties.startComponentId as ComponentId,
                pinId: wire.properties.startPinId,
                role:
                  wire.properties.startRole === "source" ||
                  wire.properties.startRole === "target" ||
                  wire.properties.startRole === "inout"
                    ? wire.properties.startRole
                    : "inout",
              },
            }
          : {}),
      ...(wire.end
        ? {
            end: {
              componentId: wire.end.componentId,
              pinId: wire.end.pinId,
              role: wire.end.role,
            },
          }
        : typeof wire.properties?.endComponentId === "string" &&
            typeof wire.properties?.endPinId === "string"
          ? {
              end: {
                componentId: wire.properties.endComponentId as ComponentId,
                pinId: wire.properties.endPinId,
                role:
                  wire.properties.endRole === "source" ||
                  wire.properties.endRole === "target" ||
                  wire.properties.endRole === "inout"
                    ? wire.properties.endRole
                    : "inout",
              },
            }
          : {}),
      ...(wire.junctionIds?.length
        ? { junctionIds: [...wire.junctionIds] }
        : typeof wire.properties?.junctionIds === "string" && wire.properties.junctionIds.length > 0
          ? { junctionIds: wire.properties.junctionIds.split(",") as JunctionId[] }
          : {}),
      ...(wire.busTap ? { busTap: { ...wire.busTap } } : {}),
    })),
    ...(circuit.junctions
      ? {
          junctions: circuit.junctions.map((junction) => ({
            id: junction.id as JunctionId,
            x: junction.position.x,
            y: junction.position.y,
            wireIds: junction.wireIds as WireId[],
          })),
        }
      : {}),
    ...(circuit.layers ? { layers: circuit.layers.map((layer) => ({ ...layer })) } : {}),
    ...(circuit.activeLayerId ? { activeLayerId: circuit.activeLayerId } : {}),
  };
}

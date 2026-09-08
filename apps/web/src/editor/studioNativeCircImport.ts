import type { LogisimCircuit } from "@signal-foundry/logisim-compat";
import type { ComponentId } from "@signal-foundry/core";
import type { EditorWireEndpoint } from "./document/commands";
import type { GeneratedPlacement, GeneratedWire } from "./workspace/generatedPlacement";

/** Restore the explicitly tagged native round-trip extension, including wire paths. */
export function nativeCircPlacement(circuit: LogisimCircuit): GeneratedPlacement {
  const ids = new Map(
    circuit.components.map((part) => [
      part.xmlAttributes["signal-foundry-id"] ?? part.id,
      crypto.randomUUID() as ComponentId,
    ]),
  );
  if (ids.size !== circuit.components.length)
    throw new Error("Duplicate native component identity");
  const groups = new Map<string, number>();
  for (const wire of circuit.wires) {
    const group = wire.xmlAttributes["signal-foundry-wire"];
    if (group)
      groups.set(
        group,
        (groups.get(group) ?? 0) + (wire.xmlAttributes["signal-foundry-points"] ? 1 : 0),
      );
  }
  if ([...groups.values()].some((count) => count !== 1))
    throw new Error("Invalid native wire group");
  const endpoint = (raw: string | undefined): EditorWireEndpoint | undefined => {
    if (!raw) return undefined;
    const value = JSON.parse(raw);
    const componentId = ids.get(value.componentId);
    if (
      !componentId ||
      typeof value.pinId !== "string" ||
      !["source", "target", "inout"].includes(value.role)
    )
      throw new Error("Invalid native pin reference");
    return { componentId, pinId: value.pinId, role: value.role };
  };
  const wires: GeneratedWire[] = [];
  for (const wire of circuit.wires) {
    const attrs = wire.xmlAttributes;
    if (attrs["signal-foundry-wire"] && !attrs["signal-foundry-points"]) continue;
    const points: unknown = attrs["signal-foundry-points"]
      ? JSON.parse(attrs["signal-foundry-points"])
      : [wire.from?.x, wire.from?.y, wire.to?.x, wire.to?.y];
    if (
      !Array.isArray(points) ||
      points.length < 4 ||
      points.length % 2 ||
      !points.every((point) => typeof point === "number" && Number.isFinite(point))
    )
      throw new Error("Invalid native wire path");
    const path = Array.from({ length: points.length / 2 }, (_, index) => ({
      x: points[index * 2] as number,
      y: points[index * 2 + 1] as number,
    }));
    const start = endpoint(attrs["signal-foundry-start"]);
    const end = endpoint(attrs["signal-foundry-end"]);
    wires.push({
      points: path,
      ...(start ? { start } : {}),
      ...(end ? { end } : {}),
      ...(attrs.label ? { label: attrs.label } : {}),
    });
  }
  return {
    components: circuit.components.map((part) => {
      const rotation = part.rotationDegrees ?? 0;
      if (!part.location || !part.mapping.typeId || ![0, 90, 180, 270].includes(rotation))
        throw new Error("Invalid native component placement");
      return {
        id: ids.get(part.xmlAttributes["signal-foundry-id"] ?? part.id)!,
        typeId: part.mapping.typeId,
        x: part.location.x,
        y: part.location.y,
        rotation: rotation as 0 | 90 | 180 | 270,
        ...(part.label ? { label: part.label } : {}),
      };
    }),
    wires,
  };
}

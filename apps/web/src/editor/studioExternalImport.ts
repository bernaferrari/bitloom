import { externalCircuitTopology, type LogisimCircuit } from "@signal-foundry/logisim-compat";
import type { ComponentId } from "@signal-foundry/core";
import { componentWorldPins } from "./document/componentGeometry";
import type {
  GeneratedPart,
  GeneratedPlacement,
  GeneratedWire,
} from "./workspace/generatedPlacement";

/** Convert verified external scalar gates using pin identity, not pixel proximity.
 * Routing is rebuilt between native pins; callers must disclose that layout change.
 */
export function externalCircuitToPlacement(circuit: LogisimCircuit): GeneratedPlacement {
  const topology = externalCircuitTopology(circuit);
  if (!topology.ok) throw new Error(topology.reason);
  const parts = new Map<string, GeneratedPart>();
  for (const component of circuit.components) {
    if (Object.entries(component.attributes).some(([k, v]) => /^negate\d+$/.test(k) && v === "true")) {
      throw new Error("Studio cannot represent inverted gate inputs. Open this circuit in Logigood.");
    }
    if (
      component.mapping.typeId === "C-LED" &&
      ![undefined, "true", "1"].includes(component.attributes.active)
    ) {
      throw new Error("Active-low LED display behavior is not supported for import yet.");
    }
    if ((component.bitWidth ?? 1) !== 1 || (component.attributes.out ?? "01") !== "01") {
      throw new Error("External packed or three-state gate semantics require a separate mapping");
    }
    const rotation = component.rotationDegrees ?? 0;
    if (![0, 90, 180, 270].includes(rotation)) throw new Error("Unsupported rotation");
    parts.set(component.id, {
      id: crypto.randomUUID() as ComponentId,
      typeId: component.mapping.typeId!,
      x: component.location!.x * 2 + 120,
      y: component.location!.y * 2 + 160,
      rotation: rotation as 0 | 90 | 180 | 270,
      ...(component.label ? { label: component.label } : {}),
    });
  }
  const wires: GeneratedWire[] = [];
  for (const net of topology.nets) {
    const pins = net.map((pin) => {
      const part = parts.get(pin.componentId)!;
      const native = componentWorldPins(part, {}).find((candidate) => candidate.id === pin.pinId);
      if (!native) throw new Error(`Missing native pin ${pin.pinId}`);
      return {
        point: { x: native.x, y: native.y },
        endpoint: {
          componentId: part.id!,
          pinId: pin.pinId,
          role: pin.direction === "out" ? ("source" as const) : ("target" as const),
        },
      };
    });
    const anchor = pins.find((pin) => pin.endpoint.role === "source") ?? pins[0];
    if (!anchor) continue;
    for (const pin of pins) {
      if (pin === anchor) continue;
      const middleX = (anchor.point.x + pin.point.x) / 2;
      wires.push({
        points: [
          anchor.point,
          { x: middleX, y: anchor.point.y },
          { x: middleX, y: pin.point.y },
          pin.point,
        ],
        start: anchor.endpoint,
        end: pin.endpoint,
      });
    }
  }
  return { components: [...parts.values()], wires };
}

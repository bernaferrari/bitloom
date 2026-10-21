import type { Circuit } from "../model/types";
import { SIGNAL_ANNOTATION_PART_CAP } from "./signalAnnotationScope";

const inputSources = new Set(["switch", "button", "number", "clock"]);
const logicGates = new Set(["and", "nand", "or", "nor", "xor", "xnor", "not", "buf"]);

/**
 * Moving words follow the thing being inspected. Selecting a component exposes
 * its attached wires; selecting a wire exposes only that wire. Null preserves
 * the explicit All presentation, while an empty set is a quiet overview.
 * Operating an input includes the immediate primitive gate's result, so traffic
 * does not disappear at its socket. That exception stops before the next gate.
 */
export function focusedSignalWires(circuit: Circuit, selected: readonly string[], focus: ReadonlySet<string> | null): ReadonlySet<string> | null {
  if (focus === null) return null;
  if (focus.size === 0) return new Set();
  const ids = new Set(selected);
  const parts = new Set(circuit.parts.filter((part) => ids.has(part.id)).map((part) => part.id));
  const operated = new Set(circuit.parts.filter((part) => parts.has(part.id) && inputSources.has(part.kind)).map((part) => part.id));
  const kinds = new Map(circuit.parts.map((part) => [part.id, part.kind]));
  const context = new Set(parts), receivers = new Set<string>();
  // Derive the first receiving stage from actual selected inputs, independently of
  // whether a caller has already expanded its selected-part neighbourhood.
  for (const wire of circuit.wires) {
    if (!operated.has(wire.from.part) || !kinds.has(wire.to.part)) continue;
    if (!context.has(wire.to.part) && context.size >= SIGNAL_ANNOTATION_PART_CAP) continue;
    context.add(wire.to.part);
    if (logicGates.has(kinds.get(wire.to.part)!)) receivers.add(wire.to.part);
  }
  return new Set(circuit.wires.filter((wire) => ids.has(wire.id) || parts.has(wire.from.part) || parts.has(wire.to.part) || receivers.has(wire.from.part)).map((wire) => wire.id));
}

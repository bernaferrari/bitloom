import type { Circuit } from "../model/types";
import { commit } from "./editor";

/** Restore automatic paths without touching connections, names, tags or crossings. */
export function automaticWireRoutes(circuit: Circuit, ids: ReadonlySet<string>): Circuit {
  let changed = false;
  const wires = circuit.wires.map(wire => {
    if (!ids.has(wire.id) || !wire.via) return wire;
    changed = true;
    const { via: _manual, ...automatic } = wire;
    return automatic;
  });
  return changed ? { ...circuit, wires } : circuit;
}
export function cleanWireRoutes(ids: readonly string[]) {
  const selected = new Set(ids);
  commit(circuit => automaticWireRoutes(circuit, selected));
}

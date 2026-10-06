import type { BoardDocument } from "./boardTypes";
import type { CircuitDocument, ValidationIssue } from "./types";

/** Validate real component ownership without inventing device mappings for arbitrary logical gates. */
export function boardProjectIssues(board: BoardDocument, circuits: Readonly<Record<string, CircuitDocument>>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const physicalNets = new Map(board.nets.flatMap((net) => net.pins.map((pin) =>
    [`${pin.deviceId}\u0000${pin.packagePin}`, net.id] as const)));
  const parents = new Map<string, string>();
  const root = (id: string): string => {
    if (!parents.has(id)) parents.set(id, id);
    let current = id;
    while (parents.get(current) !== current) current = parents.get(current)!;
    return current;
  };
  const join = (a: string, b: string) => parents.set(root(b), root(a));
  const portKey = (circuitId: string, componentId: string, portId: string) =>
    `${circuitId}\u0000pin\u0000${componentId}\u0000${portId}`;
  for (const circuit of Object.values(circuits)) {
    const wireKey = (id: string) => `${circuit.id}\u0000wire\u0000${id}`;
    for (const wire of circuit.wires) {
      // Older project validation permits unrecognized legacy wire entries; they carry no identity.
      if (!wire || typeof wire !== "object") continue;
      // Bus taps need scalar-bit elaboration; do not incorrectly equate different bus bits here.
      if (wire.busTap) continue;
      for (const endpoint of [wire.start, wire.end]) {
        if (endpoint) join(wireKey(wire.id), portKey(circuit.id, endpoint.componentId, endpoint.pinId));
      }
      for (const junctionId of wire.junctionIds ?? []) join(wireKey(wire.id), `${circuit.id}\u0000junction\u0000${junctionId}`);
    }
    for (const junction of circuit.junctions ?? []) {
      for (const wireId of junction.wireIds) join(wireKey(wireId), `${circuit.id}\u0000junction\u0000${junction.id}`);
    }
  }
  const logicalNetAssignments = new Map<string, string>();
  board.devices.forEach((device, deviceIndex) => {
    device.pinBindings.forEach((binding, bindingIndex) => {
      const path = `devices[${deviceIndex}].pinBindings[${bindingIndex}]`;
      const circuit = circuits[binding.circuitId];
      if (!circuit) {
        issues.push({ path: `${path}.circuitId`, message: "Logical circuit is missing from project" });
        return;
      }
      if (!circuit.components.some((component) => component.id === binding.componentId)) {
        issues.push({ path: `${path}.componentId`, message: "Logical component is missing from circuit" });
        return;
      }
      const physicalNet = physicalNets.get(`${device.id}\u0000${binding.packagePin}`);
      if (!physicalNet || binding.bit !== undefined) return;
      const logicalNet = root(portKey(binding.circuitId, binding.componentId, binding.portId));
      const previous = logicalNetAssignments.get(logicalNet);
      if (previous !== undefined && previous !== physicalNet)
        issues.push({ path, message: "Connected logical ports are assigned to different physical nets" });
      logicalNetAssignments.set(logicalNet, physicalNet);
    });
  });
  return issues;
}

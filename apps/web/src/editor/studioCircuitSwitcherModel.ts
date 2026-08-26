export function circuitNameById(
  circuits: readonly { id: string; name: string }[],
  id: string,
): string {
  return circuits.find((circuit) => circuit.id === id)?.name ?? id;
}

export function parentModuleId(
  moduleStack: readonly string[],
  fallbackId: string,
): string {
  return moduleStack[moduleStack.length - 2] ?? fallbackId;
}

export function hierarchySupportTopic(): "hierarchy" {
  return "hierarchy";
}

export function currentCircuitLabel(
  circuits: readonly { id: string; name: string }[],
  circuitId: string,
  circuitName: string,
): string {
  return circuitNameById(circuits, circuitId) || circuitName;
}

export function formatSelectionText(
  components: readonly {
    typeId: string;
    id: string;
    x: number;
    y: number;
    rotation?: number;
    label?: string;
  }[],
  wires: readonly { id: string; points: number[] }[],
): string {
  const lines: string[] = ["# circuit-studio selection"];
  for (const component of components) {
    lines.push(
      `${component.typeId} ${component.id} @${component.x},${component.y} r${component.rotation ?? 0}${component.label ? ` "${component.label}"` : ""}`,
    );
  }
  for (const wire of wires) {
    lines.push(`WIRE ${wire.id} ${wire.points.join(",")}`);
  }
  return lines.join("\n");
}

export function pinConnectedToWire(
  pin: { x: number; y: number },
  wires: readonly { points: number[] }[],
): boolean {
  return wires.some((wire) => {
    if (wire.points.length < 4) return false;
    const endpoints = [
      { x: wire.points[0]!, y: wire.points[1]! },
      { x: wire.points[wire.points.length - 2]!, y: wire.points[wire.points.length - 1]! },
    ];
    return endpoints.some((endpoint) => Math.hypot(endpoint.x - pin.x, endpoint.y - pin.y) <= 1);
  });
}

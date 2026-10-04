type Part = Readonly<{
  id: string;
  locked?: boolean;
}>;

export function deleteSelectionPlan(
  input: Readonly<{
    components: readonly Part[];
    selectedIds: readonly string[];
    selectedWireIds: readonly string[];
    wires: readonly {
      id: string; points: number[];
      start?: { componentId: string }; end?: { componentId: string };
    }[];
    pinPointsFor: (id: string) => readonly { x: number; y: number }[];
    attachThreshold?: number;
  }>,
): Readonly<{
  deleteComponentIds: readonly string[];
  deleteWireIds: readonly string[];
  lockedSkipped: number;
}> {
  const deleteComponentIds = input.selectedIds.filter((id) => {
    const part = input.components.find((part) => part.id === id);
    return part && !part.locked;
  });
  const lockedSkipped = input.selectedIds.length - deleteComponentIds.length;
  const threshold = input.attachThreshold ?? 3;
  const pinPoints = deleteComponentIds.flatMap((id) => [...input.pinPointsFor(id)]);
  const wireIds = new Set(input.selectedWireIds);
  for (const wire of input.wires) {
    const points = wire.points;
    if (points.length < 4) continue;
    const ends = [
      { x: points[0]!, y: points[1]! },
      { x: points[points.length - 2]!, y: points[points.length - 1]! },
    ];
    if (ends.some((end, index) => {
      const endpoint = index === 0 ? wire.start : wire.end;
      return endpoint ? deleteComponentIds.includes(endpoint.componentId) :
        pinPoints.some((point) => Math.hypot(point.x - end.x, point.y - end.y) <= threshold);
    })) {
      wireIds.add(wire.id);
    }
  }
  return { deleteComponentIds, deleteWireIds: [...wireIds], lockedSkipped };
}

export function cutSelectionPlan(
  input: Readonly<{
    components: readonly Part[];
    selectedIds: readonly string[];
    wires: readonly { id: string; points: number[] }[];
    junctions: readonly { id: string; wireIds: readonly string[] }[];
    pinPointsFor: (id: string) => readonly { x: number; y: number }[];
    attachThreshold: number;
    copiedWireIds?: readonly string[];
  }>,
): Readonly<{
  componentIds: readonly string[];
  wireIds: readonly string[];
  junctionIds: readonly string[];
}> {
  const componentIds = input.selectedIds.filter((id) => {
    const part = input.components.find((part) => part.id === id);
    return part && !part.locked;
  });
  const pinPts = componentIds.flatMap((id) => [...input.pinPointsFor(id)]);
  const nearPin = (x: number, y: number) =>
    pinPts.some((point) => Math.hypot(point.x - x, point.y - y) <= input.attachThreshold);
  const wireIds: string[] = [...(input.copiedWireIds ?? [])];
  // delete internal wires first (both ends on selected pins)
  for (const wire of input.wires) {
    if (input.copiedWireIds) break;
    const pts = flatWirePoints(wire.points);
    if (pts.length < 2) continue;
    const start = pts[0]!;
    const end = pts[pts.length - 1]!;
    if (nearPin(start.x, start.y) && nearPin(end.x, end.y)) wireIds.push(String(wire.id));
  }
  const junctionIds = input.junctions
    .filter((junction) => junction.wireIds.length > 0 &&
      junction.wireIds.every((wireId) => wireIds.includes(String(wireId))))
    .map((junction) => String(junction.id));
  return { componentIds, wireIds, junctionIds };
}

export function flatWirePoints(
  points: readonly number[],
): readonly { readonly x: number; readonly y: number }[] {
  const paired: { x: number; y: number }[] = [];
  for (let index = 0; index + 1 < points.length; index += 2) {
    paired.push({ x: points[index]!, y: points[index + 1]! });
  }
  return paired;
}

export function duplicatePasteOrigin(
  input: Readonly<{
    positions: readonly { x: number; y: number }[];
    inPlace: boolean;
    cascade: number;
    grid: number;
  }>,
): Readonly<{ cascade: number; base: { readonly x: number; readonly y: number } }> {
  const minX = Math.min(...input.positions.map((position) => position.x));
  const minY = Math.min(...input.positions.map((position) => position.y));
  const cascade = input.inPlace ? input.cascade : input.cascade + 1;
  return {
    cascade,
    base: input.inPlace
      ? { x: minX, y: minY }
      : { x: minX + input.grid * 2, y: minY + input.grid * 2 },
  };
}

export function copiedWiresSuffix(wireCount: number): string {
  if (!wireCount) return "";
  return ` + ${wireCount} wire${wireCount === 1 ? "" : "s"}`;
}

export function copiedLineCount(text: string): number {
  return text.split("\n").length - 1;
}

export function deleteCountLabels(
  plan: Readonly<{
    deleteComponentIds: readonly string[];
    deleteWireIds: readonly string[];
    lockedSkipped: number;
  }>,
): Readonly<{ parts: string; wires: string; skipped: string }> {
  const partCount = plan.deleteComponentIds.length;
  const wireCount = plan.deleteWireIds.length;
  return {
    parts: partCount ? `${partCount} part${partCount === 1 ? "" : "s"}` : "",
    wires: wireCount ? `${wireCount} wire${wireCount === 1 ? "" : "s"}` : "",
    skipped: plan.lockedSkipped ? `${plan.lockedSkipped} locked skipped` : "",
  };
}

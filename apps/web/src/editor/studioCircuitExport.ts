export type CircuitPartSnapshot = {
  typeId: string;
  x: number;
  y: number;
  label?: string | undefined;
  variant?: string | undefined;
};

export function circuitPartsSnapshot(
  components: readonly { typeId: string; x: number; y: number; label?: string; variant?: string }[],
  wires: readonly { points: readonly number[] }[],
): { components: CircuitPartSnapshot[]; wires: { points: number[] }[] } {
  return {
    components: components.map((component) => ({
      typeId: component.typeId,
      x: component.x,
      y: component.y,
      label: component.label,
      variant: component.variant,
    })),
    wires: wires.map((wire) => ({ points: [...wire.points] })),
  };
}

export function circuitFileDocument(
  name: string,
  circuit: string,
  components: readonly { typeId: string; x: number; y: number; label?: string; variant?: string }[],
  wires: readonly { points: readonly number[] }[],
): {
  format: "circuit-studio-circuit@1";
  name: string;
  circuit: string;
  components: CircuitPartSnapshot[];
  wires: { points: number[] }[];
} {
  return {
    format: "circuit-studio-circuit@1",
    name,
    circuit,
    ...circuitPartsSnapshot(components, wires),
  };
}

export function starlarkWiresFromPoints(
  wires: readonly { points: readonly number[] }[],
): { points: { x: number; y: number }[] }[] {
  return wires.flatMap((wire) => {
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i + 1 < wire.points.length; i += 2)
      points.push({ x: wire.points[i]!, y: wire.points[i + 1]! });
    return points.length >= 2 ? [{ points }] : [];
  });
}

export function circuitDownloadStem(name: string): string {
  return name.replace(/\s+/g, "-").toLowerCase() || "circuit";
}

export function starlarkGeneratedComponents<TId>(
  components: readonly {
    id: TId;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    rotation?: number;
  }[],
): {
  id: TId;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  rotation?: 90 | 180 | 270;
}[] {
  return components.map((component) => ({
    id: component.id,
    typeId: component.typeId,
    x: component.x,
    y: component.y,
    ...(component.label ? { label: component.label } : {}),
    ...(component.rotation === 90 || component.rotation === 180 || component.rotation === 270
      ? { rotation: component.rotation }
      : {}),
  }));
}

export function importedCircuitSnapshot(data: {
  components?: readonly {
    typeId: string;
    x: number;
    y: number;
    label?: string;
    variant?: string;
  }[];
  wires?: readonly { points: number[] }[];
}): {
  components: {
    id: string;
    typeId: string;
    x: number;
    y: number;
    rotation: 0;
    label: string;
    variant: string;
    zIndex: number;
  }[];
  wires: { id: string; points: number[] }[];
} {
  return {
    components: (data.components ?? []).map((component, index) => ({
      id: `imp_${index}`,
      typeId: component.typeId,
      x: component.x,
      y: component.y,
      rotation: 0,
      label: component.label ?? "",
      variant: component.variant ?? "default",
      zIndex: index,
    })),
    wires: (data.wires ?? []).map((wire, index) => ({
      id: `impw_${index}`,
      points: wire.points,
    })),
  };
}

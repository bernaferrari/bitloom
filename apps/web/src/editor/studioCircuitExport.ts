import {
  DEFAULT_LAYERS,
  type YComponent,
  type YWire,
  type YJunction,
  type CircuitLayer,
} from "@signal-foundry/collab";

export type CircuitPartSnapshot = {
  typeId: string;
  x: number;
  y: number;
  label?: string | undefined;
  variant?: string | undefined;
} & Partial<Omit<YComponent, "typeId" | "x" | "y" | "label" | "variant">>;

export type CircuitWireSnapshot = { points: readonly number[] } & Partial<Omit<YWire, "points">>;
export type CircuitSnapshotDetails = {
  junctions?: readonly YJunction[];
  layers?: readonly CircuitLayer[];
  activeLayerId?: string;
};

export function circuitPartsSnapshot(
  components: readonly CircuitPartSnapshot[],
  wires: readonly CircuitWireSnapshot[],
  details: CircuitSnapshotDetails = {},
) {
  return {
    components: components.map((component) => ({
      ...component,
      label: component.label,
      variant: component.variant,
    })),
    wires: wires.map((wire) => ({
      ...wire,
      points: [...wire.points],
      ...(wire.start ? { start: { ...wire.start } } : {}),
      ...(wire.end ? { end: { ...wire.end } } : {}),
      ...(wire.busTap ? { busTap: { ...wire.busTap } } : {}),
      ...(wire.junctionIds ? { junctionIds: [...wire.junctionIds] } : {}),
    })),
    ...(details.junctions
      ? {
          junctions: details.junctions.map((junction) => ({
            ...junction,
            wireIds: [...junction.wireIds],
          })),
        }
      : {}),
    ...(details.layers
      ? {
          layers: details.layers.map((layer) => ({
            ...layer,
            visible: layer.visible !== false,
            locked: !!layer.locked,
          })),
        }
      : {}),
    ...(details.activeLayerId ? { activeLayerId: details.activeLayerId } : {}),
  };
}

export function circuitFileDocument(
  name: string,
  circuit: string,
  components: readonly CircuitPartSnapshot[],
  wires: readonly CircuitWireSnapshot[],
  details: CircuitSnapshotDetails = {},
) {
  return {
    format: "circuit-studio-circuit@1" as const,
    name,
    circuit,
    ...circuitPartsSnapshot(components, wires, details),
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
  return (
    [...name.trim()]
      .map((char) => (char.charCodeAt(0) < 32 || /[<>:"/\\|?*]/.test(char) ? "-" : char))
      .join("")
      .replace(/\s+/g, "-")
      .toLowerCase() || "circuit"
  );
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

export function importedCircuitSnapshot(
  data: {
    components?: readonly CircuitPartSnapshot[];
    wires?: readonly CircuitWireSnapshot[];
  } & CircuitSnapshotDetails,
) {
  const snapshot = circuitPartsSnapshot(data.components ?? [], data.wires ?? [], data);
  return {
    ...snapshot,
    components: snapshot.components.map((component, index) => ({
      ...component,
      id: (component.id ?? `imp_${index}`) as YComponent["id"],
      rotation: component.rotation ?? 0,
      label: component.label ?? "",
      variant: component.variant ?? "default",
      zIndex: component.zIndex ?? index,
    })),
    wires: snapshot.wires.map((wire, index) => ({
      ...wire,
      id: (wire.id ?? `impw_${index}`) as YWire["id"],
    })),
  };
}

/** Validate file structure before replacing a live circuit. Legacy point-only files remain supported. */
export function parseCircuitFile(raw: string): ReturnType<typeof importedCircuitSnapshot> {
  const data = JSON.parse(raw);
  const finite = (value: unknown) => typeof value === "number" && Number.isFinite(value);
  const id = (value: unknown): value is string => typeof value === "string" && !!value.trim();
  const strings = (value: object, keys: string[]) =>
    keys.every((key) => {
      const field = Reflect.get(value, key);
      return field === undefined || typeof field === "string";
    });
  if (
    !data ||
    typeof data !== "object" ||
    (!Array.isArray(data.components) && !Array.isArray(data.wires))
  )
    throw new Error("Missing circuit parts or wires");
  if (data.format !== undefined && data.format !== "circuit-studio-circuit@1")
    throw new Error("Unsupported circuit file format");
  if (
    data.components !== undefined &&
    (!Array.isArray(data.components) ||
      data.components.some(
        (part: CircuitPartSnapshot) =>
          !part ||
          typeof part.typeId !== "string" ||
          !part.typeId ||
          !finite(part.x) ||
          !finite(part.y) ||
          !strings(part, [
            "label",
            "variant",
            "code",
            "inputValue",
            "layerId",
            "groupId",
            "refCircuitId",
          ]) ||
          (part.id !== undefined && !id(part.id)) ||
          (part.locked !== undefined && typeof part.locked !== "boolean") ||
          (part.zIndex !== undefined && !finite(part.zIndex)) ||
          (part.inputValue !== undefined && !/^[01XZ]+$/i.test(part.inputValue)) ||
          (part.rotation !== undefined && ![0, 90, 180, 270].includes(part.rotation)),
      ))
  )
    throw new Error("Invalid circuit parts");
  const partIds = (data.components ?? []).map(
    (part: CircuitPartSnapshot, index: number) => part.id ?? `imp_${index}`,
  );
  const knownParts = new Set<string>(partIds);
  if (knownParts.size !== partIds.length) throw new Error("Duplicate component IDs");
  const endpointValid = (endpoint: YWire["start"]) =>
    endpoint === undefined ||
    (!!endpoint &&
      knownParts.has(endpoint.componentId) &&
      id(endpoint.pinId) &&
      ["source", "target", "inout"].includes(endpoint.role));
  if (
    data.wires !== undefined &&
    (!Array.isArray(data.wires) ||
      data.wires.some(
        (wire: CircuitWireSnapshot) =>
          !wire ||
          !Array.isArray(wire.points) ||
          wire.points.length < 4 ||
          wire.points.length % 2 !== 0 ||
          !wire.points.every(finite) ||
          (wire.id !== undefined && !id(wire.id)) ||
          !strings(wire, ["label", "layerId"]) ||
          (wire.bitWidth !== undefined &&
            (!Number.isInteger(wire.bitWidth) || wire.bitWidth < 1)) ||
          !endpointValid(wire.start) ||
          !endpointValid(wire.end) ||
          (wire.busTap !== undefined &&
            (!wire.busTap ||
              !Number.isInteger(wire.busTap.sourceWidth) ||
              wire.busTap.sourceWidth < 1 ||
              !Number.isInteger(wire.busTap.offset) ||
              wire.busTap.offset < 0 ||
              !Number.isInteger(wire.busTap.width) ||
              wire.busTap.width < 1 ||
              wire.busTap.offset + wire.busTap.width > wire.busTap.sourceWidth)),
      ))
  )
    throw new Error("Invalid circuit wires");
  const wireIds = (data.wires ?? []).map(
    (wire: CircuitWireSnapshot, index: number) => wire.id ?? `impw_${index}`,
  );
  const knownWires = new Set<string>(wireIds);
  if (knownWires.size !== wireIds.length) throw new Error("Duplicate wire IDs");
  if (
    data.junctions !== undefined &&
    (!Array.isArray(data.junctions) ||
      data.junctions.some(
        (junction: YJunction) =>
          !junction ||
          !finite(junction.x) ||
          !finite(junction.y) ||
          !id(junction.id) ||
          !Array.isArray(junction.wireIds) ||
          junction.wireIds.some((wireId) => !knownWires.has(wireId)),
      ))
  )
    throw new Error("Invalid circuit junctions");
  const junctionIds = (data.junctions ?? []).map((junction: YJunction) => junction.id);
  const knownJunctions = new Set<string>(junctionIds);
  if (knownJunctions.size !== junctionIds.length) throw new Error("Duplicate junction IDs");
  if (
    (data.wires ?? []).some(
      (wire: CircuitWireSnapshot) =>
        wire.junctionIds !== undefined &&
        (!Array.isArray(wire.junctionIds) ||
          wire.junctionIds.some((junctionId) => !knownJunctions.has(junctionId))),
    )
  )
    throw new Error("Missing circuit junction");
  if (
    data.layers !== undefined &&
    (!Array.isArray(data.layers) ||
      data.layers.some(
        (layer: CircuitLayer) =>
          !layer ||
          !id(layer.id) ||
          typeof layer.name !== "string" ||
          !strings(layer, ["color"]) ||
          (layer.z !== undefined && !finite(layer.z)) ||
          (layer.visible !== undefined && typeof layer.visible !== "boolean") ||
          (layer.locked !== undefined && typeof layer.locked !== "boolean"),
      ))
  )
    throw new Error("Invalid circuit layers");
  if (data.activeLayerId !== undefined && !id(data.activeLayerId))
    throw new Error("Invalid active layer");
  const layers: CircuitLayer[] = data.layers ?? DEFAULT_LAYERS;
  {
    const layerIds = layers.map((layer: CircuitLayer) => layer.id);
    const knownLayers = new Set<string>(layerIds);
    if (
      !knownLayers.size ||
      knownLayers.size !== layerIds.length ||
      (data.activeLayerId !== undefined && !knownLayers.has(data.activeLayerId)) ||
      [...(data.components ?? []), ...(data.wires ?? [])].some(
        (item: { layerId?: string }) =>
          item.layerId !== undefined && !knownLayers.has(item.layerId),
      )
    )
      throw new Error("Missing or duplicate circuit layer");
  }
  const defaultLayer = layers.find((layer) => layer.id === "L0") ?? layers[0]!;
  return importedCircuitSnapshot({
    ...data,
    layers,
    activeLayerId: data.activeLayerId ?? defaultLayer.id,
    components: (data.components ?? []).map((part: CircuitPartSnapshot) => ({
      ...part,
      layerId: part.layerId ?? defaultLayer.id,
    })),
    wires: (data.wires ?? []).map((wire: CircuitWireSnapshot) => ({
      ...wire,
      layerId: wire.layerId ?? defaultLayer.id,
    })),
  });
}

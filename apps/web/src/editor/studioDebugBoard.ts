export type DebugBoardPart = Readonly<{
  id: string | number;
  typeId: string;
  label?: string;
  layerId?: string;
}>;

export type DebugBoardLayer = Readonly<{
  id: string;
  visible?: boolean;
}>;

export function visibleBoardComponents(
  components: readonly DebugBoardPart[],
  activeLayerId: string,
  ghostOtherLayers: boolean,
  layers: readonly DebugBoardLayer[],
): readonly DebugBoardPart[] {
  return components.filter((component) => {
    const layerId = component.layerId ?? "L0";
    if (layerId !== activeLayerId && !ghostOtherLayers) return false;
    const layer = layers.find((entry) => entry.id === layerId);
    return layer?.visible !== false;
  });
}

export type DebugBoardSnapshotInput = Readonly<{
  bindingReady: boolean;
  components?: readonly DebugBoardPart[];
  wires?: readonly { id?: string | number }[];
  layers?: readonly DebugBoardLayer[];
  activeLayerId?: string;
  ghostOtherLayers?: boolean;
  missionId?: string;
  check?: () => unknown;
  camera?: unknown;
  tool?: string;
  hasRenderer?: boolean;
  sceneComps?: readonly {
    typeId?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    label?: string;
    hexDigit?: string;
  }[];
  sceneWires?: readonly { points: readonly { x: number; y: number }[] }[];
  predictionLocked?: boolean;
}>;

export function debugBoardSnapshot(
  input: DebugBoardSnapshotInput,
): Readonly<Record<string, unknown>> {
  if (!input.bindingReady) return { err: "no binding" };
  const components = input.components ?? [];
  const wires = input.wires ?? [];
  const layers = input.layers ?? [];
  const active = input.activeLayerId ?? "L0";
  const visible = visibleBoardComponents(components, active, !!input.ghostOtherLayers, layers);
  let result: unknown = null;
  try {
    result = input.check ? input.check() : null;
  } catch {
    result = null;
  }
  return {
    missionId: input.missionId,
    n: components.length,
    nComp: components.length,
    nWire: wires.length,
    nVisible: visible.length,
    components: components.map((component) => ({
      id: String(component.id),
      typeId: component.typeId,
      label: component.label || "",
    })),
    activeLayer: active,
    layers: layers.map((layer) => `${layer.id}:${layer.visible}`),
    labels: components.map(
      (component) => `${component.typeId}:${component.label || ""}@${component.layerId || "L0"}`,
    ),
    cam: input.camera,
    tool: input.tool,
    hasRenderer: !!input.hasRenderer,
    sceneComps: (input.sceneComps ?? []).slice(0, 16).map((component) => ({
      t: component.typeId,
      x: component.x,
      y: component.y,
      w: component.width,
      h: component.height,
      lab: component.label,
      ...(component.hexDigit !== undefined ? { hexDigit: component.hexDigit } : {}),
    })),
    wireN: wires.length,
    sceneWireN: input.sceneWires?.length ?? 0,
    wireSample: (input.sceneWires ?? [])
      .slice(0, 3)
      .map((wire) => wire.points.flatMap((point) => [point.x, point.y])),
    pred: !!input.predictionLocked,
    result,
  };
}

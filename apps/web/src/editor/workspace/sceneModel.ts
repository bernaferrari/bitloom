import type { PackedLogicValue, Point } from "@signal-foundry/core";
import type { YComponent, YGroup, YJunction, YWire } from "@signal-foundry/collab";
import type { Logic } from "@signal-foundry/simulator-js";
import type { Camera, Scene } from "@signal-foundry/renderer";
import { getComponentDef } from "@signal-foundry/components";
import { viewportWorldBounds } from "@signal-foundry/renderer";
import { selectionBoundsOf } from "../selection/geometry";
import { wireSegmentHandles } from "../wiring/connection";
import type { PointerGesture } from "../gestures/state";

export type SceneLayer = Readonly<{
  id: string;
  visible?: boolean;
}>;

export type ScenePin = Readonly<{
  id: string;
  name?: string;
  dir: "in" | "out" | "inout";
  width: number;
  x: number;
  y: number;
}>;

export type SceneGeometry = Readonly<{
  width: number;
  height: number;
  pins: readonly Readonly<{
    id: string;
    direction: "in" | "out" | "inout";
  }>[];
}>;

export type SceneBuildInput = Readonly<{
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions?: readonly YJunction[];
  groups: readonly YGroup[];
  camera: Camera;
  viewport: Readonly<{ width: number; height: number }>;
  /** Complete projections can use their own camera while 2D retains viewport culling. */
  cullViewport?: boolean;
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  selectedGroupId: string | null;
  hoverId: string | null;
  drag: PointerGesture | null;
  values: Readonly<Record<string, string>>;
  pinMap: Readonly<Record<string, string>>;
  inputDrives: Readonly<Record<string, Logic>>;
  layers: readonly SceneLayer[];
  activeLayerId: string;
  ghostOtherLayers: boolean;
  showGrid: boolean;
  showLabels: boolean;
  showPinNames: boolean;
  showValues: boolean;
  animateFlow: boolean;
  highlightPorts: boolean;
  tool: "select" | "wire" | "place" | string;
  placeType: string;
  cursorWorld: Point;
  wireDraft: readonly Point[] | null;
  wirePreviewPoints: readonly Point[] | null;
  wireConnectionPreview: Readonly<{ valid: boolean; reason?: string }> | null;
  wireFlash: readonly Point[] | null;
  wireOriginActive: boolean;
  magnetEnabled: boolean;
  magnet: Point | null;
  guidesEnabled: boolean;
  guides: readonly Readonly<{
    kind?: string;
    value?: number;
    x1?: number;
    y1?: number;
    x2?: number;
    y2?: number;
  }>[];
  timedSimulation: boolean;
  wireFlow: Readonly<Record<string, number>>;
  simulationTimePs: number;
  proposalComponents: readonly Readonly<{
    id?: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
  }>[];
  failHighlightIds?: readonly string[];
  scopeHistory: Map<string, readonly number[]>;
  getComponentSize: (component: YComponent) => Readonly<{ w: number; h: number }>;
  getComponentGeometry: (component: YComponent) => SceneGeometry;
  getWorldPins: (component: YComponent) => readonly ScenePin[];
  getNearestPin: (
    world: Point,
    maxDistancePx: number,
  ) => Readonly<{
    compId: string;
    pinId: string;
    x: number;
    y: number;
  }> | null;
  getPackedInputValue: (component: Pick<YComponent, "typeId" | "inputValue">) => PackedLogicValue;
  getComponentLabel: (component: YComponent) => string;
  getProposalLabel: (typeId: string, label?: string) => string;
  getPlaceLabel: (typeId: string) => string;
  getWirePreviewRadius: () => number;
  getWirePreviewReason: () => string | undefined;
  snapPoint: (point: Point) => Point;
  orthogonalize: (start: Point, end: Point) => readonly Point[];
}>;

export type SceneBuildResult = Readonly<{
  scene: Scene;
  selectionBounds: Readonly<{ x: number; y: number; w: number; h: number }> | null;
  nextMagnet: Point | null | undefined;
}>;

function layerIsVisible(layers: readonly SceneLayer[], layerId: string): boolean {
  return layers.find((layer) => layer.id === layerId)?.visible !== false;
}

function shouldRenderLayer(input: SceneBuildInput, layerId: string): boolean {
  if (!layerIsVisible(input.layers, layerId)) return input.ghostOtherLayers;
  return layerId === input.activeLayerId || input.ghostOtherLayers;
}

/** Saved identities outrank coordinates; legacy routes match real terminals on their own floor. */
function createScenePinReader(input: SceneBuildInput) {
  const components = new Map(
    input.components.map((component) => [String(component.id), component]),
  );
  const cached = new Map<string, readonly ScenePin[]>();
  const readings = new Map<string, string | undefined>();
  const pinsFor = (component: YComponent) => {
    const id = String(component.id);
    let pins = cached.get(id);
    if (!pins) {
      pins = input.getWorldPins(component);
      cached.set(id, pins);
      for (const pin of pins) {
        const key = `${id}.${pin.id}`;
        const node = input.pinMap[key];
        readings.set(key, node ? input.values[node] : undefined);
      }
    }
    return pins;
  };
  const savedReading = (endpoint: YWire["start"]) => {
    if (!endpoint) return undefined;
    const component = components.get(String(endpoint.componentId));
    if (!component) return undefined;
    pinsFor(component);
    return readings.get(`${endpoint.componentId}.${endpoint.pinId}`);
  };
  type Terminal = Readonly<{ node: string; value: string | undefined }>;
  let terminals: Map<string, Terminal | null> | undefined;
  const coordinateKey = (layer: string, x: number, y: number) =>
    `${layer}:${Math.round(x * 10_000)},${Math.round(y * 10_000)}`;
  const legacyReading = (wire: YWire) => {
    if (wire.points.length < 4 || wire.points.length % 2) return undefined;
    if (!terminals) {
      terminals = new Map();
      for (const component of input.components) {
        for (const pin of pinsFor(component)) {
          if (!Number.isFinite(pin.x) || !Number.isFinite(pin.y)) continue;
          const key = coordinateKey(component.layerId ?? "L0", pin.x, pin.y);
          const node = input.pinMap[`${component.id}.${pin.id}`];
          const previous = terminals.get(key);
          if (!node || (terminals.has(key) && (!previous || previous.node !== node)))
            terminals.set(key, null);
          else terminals.set(key, { node, value: input.values[node] });
        }
      }
    }
    const layer = wire.layerId ?? "L0";
    const first = terminals.get(coordinateKey(layer, wire.points[0]!, wire.points[1]!));
    const last = terminals.get(coordinateKey(layer, wire.points.at(-2)!, wire.points.at(-1)!));
    if (first === null || last === null) return undefined;
    if (first && last && first.node !== last.node) return undefined;
    return first?.value ?? last?.value;
  };
  return {
    pinsFor,
    wireReading: (wire: YWire) =>
      wire.start || wire.end
        ? (savedReading(wire.start) ?? savedReading(wire.end))
        : legacyReading(wire),
  };
}

function wireBounds(
  wire: YWire,
): Readonly<{ x: number; y: number; width: number; height: number }> | null {
  if (wire.points.length < 2) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let index = 0; index + 1 < wire.points.length; index += 2) {
    minX = Math.min(minX, wire.points[index]!);
    minY = Math.min(minY, wire.points[index + 1]!);
    maxX = Math.max(maxX, wire.points[index]!);
    maxY = Math.max(maxY, wire.points[index + 1]!);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function intersects(
  bounds: Readonly<{ x: number; y: number; width: number; height: number }> | null,
  x: number,
  y: number,
  width: number,
  height: number,
): boolean {
  return (
    !bounds ||
    (x <= bounds.x + bounds.width &&
      x + width >= bounds.x &&
      y <= bounds.y + bounds.height &&
      y + height >= bounds.y)
  );
}

function valuesForComponent(
  input: SceneBuildInput,
  component: YComponent,
  geometry: SceneGeometry,
): string | undefined {
  const probePin =
    geometry.pins.find((pin) => pin.direction === "out") ??
    (component.typeId === "C-OUTPUT" ||
    component.typeId === "C-LED" ||
    component.typeId === "C-PROBE" ||
    component.typeId === "C-HEXDIG" ||
    component.typeId === "C-SEVEN_SEG" ||
    component.typeId === "C-BITBAR" ||
    component.typeId === "C-SCOPE" ||
    component.typeId === "C-ASSERT" ||
    component.typeId === "C-LABEL"
      ? geometry.pins.find((pin) => pin.direction === "in")
      : undefined);
  const outNode = probePin ? input.pinMap[`${component.id}.${probePin.id}`] : undefined;
  let value = outNode ? input.values[outNode] : undefined;
  if (
    component.typeId.endsWith("-INPUT") &&
    component.typeId.startsWith("C-BUS") &&
    value == null
  ) {
    value = input.getPackedInputValue(component).bits.join("");
  } else if (
    (component.typeId === "C-INPUT" || component.typeId === "C-CLOCK") &&
    (value == null || value === "X")
  ) {
    value = input.inputDrives[String(component.id)] ?? "0";
  }
  if (
    (component.typeId === "C-OUTPUT" ||
      component.typeId === "C-LED" ||
      component.typeId === "C-PROBE" ||
      component.typeId === "C-SCOPE" ||
      component.typeId === "C-ASSERT" ||
      component.typeId === "C-LABEL") &&
    value == null
  ) {
    const probe = input.pinMap[`${component.id}.a`] ?? input.pinMap[`${component.id}.probe`];
    if (probe) value = input.values[probe];
    if (value == null) {
      for (const [key, candidate] of Object.entries(input.values)) {
        if (key.startsWith(`${component.id}.`) || key === `${component.id}`) {
          value = candidate;
          break;
        }
      }
    }
  }
  return value;
}

function sceneComponent(
  input: SceneBuildInput,
  component: YComponent,
  worldPins: readonly ScenePin[],
): Scene["components"][number] {
  const geometry = input.getComponentGeometry(component);
  const value = valuesForComponent(input, component, geometry);
  const selected = new Set(input.selectedIds);
  const pins = worldPins.map((pin) => {
    const node = input.pinMap[`${component.id}.${pin.id}`];
    const isMagnet =
      !!input.magnet && Math.hypot(input.magnet.x - pin.x, input.magnet.y - pin.y) < 0.5;
    return {
      id: pin.id,
      x: pin.x,
      y: pin.y,
      dir: pin.dir,
      ...(pin.name ? { name: pin.name } : {}),
      ...(node && input.values[node] ? { value: input.values[node] } : {}),
      ...(pin.width > 1 ? { bitWidth: pin.width } : {}),
      ...(isMagnet ? { magnet: true } : {}),
    };
  });
  const base = {
    id: String(component.id),
    typeId: component.typeId,
    rotation: component.rotation ?? 0,
    locked: !!component.locked,
    x: component.x,
    y: component.y,
    width: geometry.width,
    height: geometry.height,
    label: input.getComponentLabel(component),
    selected:
      selected.has(String(component.id)) ||
      (!!component.groupId && component.groupId === input.selectedGroupId),
    hovered: input.hoverId === String(component.id),
    pins,
    ...(value ? { value } : {}),
    layerId: component.layerId ?? "L0",
    ...(!layerIsVisible(input.layers, component.layerId ?? "L0") ? { layerHidden: true } : {}),
    layerDim:
      component.typeId !== "C-VIA" &&
      ((component.layerId ?? "L0") !== input.activeLayerId ||
        !layerIsVisible(input.layers, component.layerId ?? "L0")),
  };
  if (component.typeId === "C-HEXDIG") {
    const bits = ["d3", "d2", "d1", "d0"].map((pinId) => {
      const node = input.pinMap[`${component.id}.${pinId}`];
      return node ? input.values[node] : undefined;
    });
    return {
      ...base,
      hexDigit: bits.every((bit) => bit === "0" || bit === "1")
        ? Number.parseInt(bits.join(""), 2).toString(16).toUpperCase()
        : "X",
    };
  }
  if (component.typeId === "C-SEVEN_SEG") {
    return {
      ...base,
      segments: ["a", "b", "c", "d", "e", "f", "g"]
        .map((pinId) => {
          const node = input.pinMap[`${component.id}.${pinId}`];
          return node && input.values[node] === "1" ? "1" : "0";
        })
        .join(""),
    };
  }
  if (component.typeId === "C-BITBAR") {
    return {
      ...base,
      bits: ["b3", "b2", "b1", "b0"]
        .map((pinId) => {
          const node = input.pinMap[`${component.id}.${pinId}`];
          const bit = node ? input.values[node] : undefined;
          return bit === "1" ? "1" : bit === "0" ? "0" : "X";
        })
        .join(""),
    };
  }
  if (component.typeId === "C-SCOPE") {
    const id = String(component.id);
    const previous = input.scopeHistory.get(id) ?? [];
    const next = [...previous, value === "1" ? 1 : 0].slice(-32);
    input.scopeHistory.set(id, next);
    return { ...base, scope: next };
  }
  if (component.typeId === "C-ASSERT") return { ...base, assertOk: value === "1" };
  return base;
}

export function buildStudioScene(input: SceneBuildInput): SceneBuildResult {
  const renderBounds =
    input.cullViewport !== false && input.components.length >= 1_000
      ? viewportWorldBounds(
          input.camera,
          input.viewport.width || 1_440,
          input.viewport.height || 900,
          96,
        )
      : null;
  const componentVisible = (component: YComponent) => {
    const size = input.getComponentSize(component);
    return intersects(renderBounds, component.x, component.y, size.w, size.h);
  };
  const visibleComponents = input.components
    .filter(componentVisible)
    .filter((component) => shouldRenderLayer(input, component.layerId ?? "L0"));
  const visibleWires = input.wires.filter((wire) => {
    const bounds = wireBounds(wire);
    return (
      !!bounds &&
      intersects(renderBounds, bounds.x, bounds.y, bounds.width, bounds.height) &&
      shouldRenderLayer(input, wire.layerId ?? "L0")
    );
  });
  const visibleJunctions = (input.junctions ?? []).filter(
    (junction) =>
      !renderBounds ||
      (junction.x >= renderBounds.x - 12 &&
        junction.x <= renderBounds.x + renderBounds.width + 12 &&
        junction.y >= renderBounds.y - 12 &&
        junction.y <= renderBounds.y + renderBounds.height + 12),
  );
  const visibleGroups = input.groups.filter((group) =>
    intersects(renderBounds, group.x, group.y, group.w, group.h),
  );
  const pinReader = createScenePinReader(input);
  const wireById = new Map(input.wires.map((wire) => [String(wire.id), wire]));

  const scene: Scene = {
    gridSize: input.showGrid ? 10 : 0,
    animateFlow: input.animateFlow,
    showLabels: input.showLabels,
    showPinNames: input.showPinNames,
    showValues: input.showValues,
    highlightPorts: input.highlightPorts,
    ...(input.failHighlightIds?.length ? { failHighlightIds: [...input.failHighlightIds] } : {}),
    components: [
      ...visibleComponents.map((component) =>
        sceneComponent(input, component, pinReader.pinsFor(component)),
      ),
      ...input.proposalComponents.map((proposal, index) => {
        const definition = getComponentDef(proposal.typeId);
        return {
          id: proposal.id ?? `proposal-ghost-${index}`,
          typeId: proposal.typeId,
          x: proposal.x,
          y: proposal.y,
          width: definition?.width ?? 40,
          height: definition?.height ?? 28,
          label: input.getProposalLabel(proposal.typeId, proposal.label),
          ghost: true,
          pins: [],
        };
      }),
    ],
    groups: visibleGroups.map((group) => ({
      id: group.id,
      name: group.name,
      x: group.x,
      y: group.y,
      w: group.w,
      h: group.h,
      selected: input.selectedGroupId === group.id,
    })),
    wires: visibleWires.map((wire) => {
      const points: Point[] = [];
      for (let index = 0; index + 1 < wire.points.length; index += 2) {
        points.push({ x: wire.points[index]!, y: wire.points[index + 1]! });
      }
      const value = pinReader.wireReading(wire);
      const width = wire.bitWidth;
      return {
        id: String(wire.id),
        ...(wire.start ? { start: wire.start } : {}),
        ...(wire.end ? { end: wire.end } : {}),
        ...(wire.junctionIds ? { junctionIds: wire.junctionIds.map(String) } : {}),
        ...(wire.start && input.pinMap[`${wire.start.componentId}.${wire.start.pinId}`] ? { netId: input.pinMap[`${wire.start.componentId}.${wire.start.pinId}`]! } : {}),
        selected: input.selectedWireIds.includes(String(wire.id)),
        points,
        ...(value ? { value } : {}),
        ...(width ? { bitWidth: width } : {}),
        ...(wire.label ? { label: wire.label } : {}),
        ...(input.timedSimulation
          ? {
              flowT:
                input.wireFlow[String(wire.id)] ??
                (value === "1" ? Math.min(1, (input.simulationTimePs % 800) / 800) : 0),
            }
          : {}),
        layerId: wire.layerId ?? "L0",
        ...(!layerIsVisible(input.layers, wire.layerId ?? "L0") ? { layerHidden: true } : {}),
        layerDim:
          (wire.layerId ?? "L0") !== input.activeLayerId ||
          !layerIsVisible(input.layers, wire.layerId ?? "L0"),
      };
    }),
    junctions: visibleJunctions.map((junction) => ({
      id: String(junction.id),
      wireIds: junction.wireIds.map(String),
      layerId: wireById.get(String(junction.wireIds[0]))?.layerId ?? "L0",
      layerHidden: !layerIsVisible(input.layers, wireById.get(String(junction.wireIds[0]))?.layerId ?? "L0"),
      x: junction.x,
      y: junction.y,
      selected: input.selectedWireIds.some((wireId) =>
        junction.wireIds.includes(wireId as YJunction["wireIds"][number]),
      ),
    })),
    activeLayerId: input.activeLayerId,
  };

  let nextMagnet: Point | null | undefined;
  if (input.tool === "place") {
    const definition = getComponentDef(input.placeType);
    const cursorIsOnCanvas =
      Number.isFinite(input.cursorWorld.x) && Number.isFinite(input.cursorWorld.y);
    const centeredFallback = {
      x:
        input.camera.x +
        (input.viewport.width || 1_440) / Math.max(input.camera.zoom, 0.0001) / 2 -
        (definition?.width ?? 40) / 2,
      y:
        input.camera.y +
        (input.viewport.height || 900) / Math.max(input.camera.zoom, 0.0001) / 2 -
        (definition?.height ?? 28) / 2,
    };
    const point = input.snapPoint(cursorIsOnCanvas ? input.cursorWorld : centeredFallback);
    scene.preview = {
      kind: "component",
      typeId: input.placeType,
      x: point.x,
      y: point.y,
      width: definition?.width ?? 40,
      height: definition?.height ?? 28,
      ...(input.showLabels ? { label: input.getPlaceLabel(input.placeType) } : {}),
      pins: (definition?.pins ?? []).map((pin) => ({
        x: point.x + pin.offset.x,
        y: point.y + pin.offset.y,
        dir: pin.direction,
        name: pin.name,
      })),
    };
  } else if (input.wireOriginActive && input.wireDraft) {
    const snap = input.getNearestPin(input.cursorWorld, input.getWirePreviewRadius());
    const end = snap ? { x: snap.x, y: snap.y } : input.cursorWorld;
    nextMagnet = snap ? { x: snap.x, y: snap.y } : null;
    const first = input.wireDraft[0];
    if (first) {
      const points =
        input.wirePreviewPoints && input.wirePreviewPoints.length >= 2
          ? input.wirePreviewPoints.map((point) => ({ ...point }))
          : input.orthogonalize(first, end).map((point) => ({ ...point }));
      const preview: Extract<NonNullable<Scene["preview"]>, { kind: "wire" }> = {
        kind: "wire",
        points,
      };
      if (input.wireConnectionPreview) {
        preview.valid = input.wireConnectionPreview.valid;
        const reason = input.wireConnectionPreview.reason ?? input.getWirePreviewReason();
        if (reason) preview.reason = reason;
      }
      scene.preview = preview;
    }
  }

  if (input.drag?.kind === "marquee") {
    scene.marquee = {
      x: Math.min(input.drag.start.x, input.drag.current.x),
      y: Math.min(input.drag.start.y, input.drag.current.y),
      w: Math.abs(input.drag.current.x - input.drag.start.x),
      h: Math.abs(input.drag.current.y - input.drag.start.y),
    };
  }
  const magnet = input.magnetEnabled ? input.magnet : null;
  if (magnet) scene.magnet = magnet;
  if (input.wireFlash && input.wireFlash.length >= 2 && !input.wireOriginActive) {
    scene.preview = { kind: "wire", points: [...input.wireFlash] };
  }
  if (input.guidesEnabled && input.guides.length) scene.guides = [...input.guides];

  const bounds = selectionBoundsOf(input.selectedIds, input.components, input.getComponentSize);
  if (bounds) scene.selectionBounds = bounds;
  const selectedWire = input.wires.find((wire) => input.selectedWireIds.includes(String(wire.id)));
  if (selectedWire) {
    const points: Point[] = [];
    for (let index = 0; index + 1 < selectedWire.points.length; index += 2) {
      points.push({ x: selectedWire.points[index]!, y: selectedWire.points[index + 1]! });
    }
    scene.wireHandles = wireSegmentHandles(points);
  }
  return { scene, selectionBounds: bounds, nextMagnet };
}

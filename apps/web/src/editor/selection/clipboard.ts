import {
  createComponentId,
  createWireId,
  createJunctionId,
  type ComponentId,
  type WireId,
} from "@signal-foundry/core";
import type { AtomicEditorCommand, EditorWireEndpoint } from "../document/commands";
import type { EditorPoint } from "./geometry";
import type { PinOwner } from "./connectivity";
import { clipboardNetwork } from "./clipboardNetwork";
import type {
  SelectionClipboard,
  ClipboardComponent,
  ClipboardWire,
  ClipboardJunction,
} from "./clipboardTypes";
export type {
  SelectionClipboard,
  ClipboardComponent,
  ClipboardWire,
  ClipboardJunction,
} from "./clipboardTypes";

export function pasteBaseForLocation(
  clipboard: SelectionClipboard,
  options: Readonly<{
    inPlace: boolean;
    lastPointer: EditorPoint | null;
    canvasCenter: EditorPoint;
    grid: number;
  }>,
): EditorPoint {
  const point = options.inPlace
    ? { x: clipboard.originX, y: clipboard.originY }
    : (options.lastPointer ?? options.canvasCenter);
  return {
    x: Math.round(point.x / options.grid) * options.grid,
    y: Math.round(point.y / options.grid) * options.grid,
  };
}

export function createSelectionClipboard(
  components: readonly ClipboardComponent[],
  wires: readonly ClipboardWire[],
  pinOwners: readonly PinOwner[],
  threshold: number,
  junctions: readonly ClipboardJunction[] = [],
): SelectionClipboard | null {
  if (!components.length) return null;
  const originX = Math.min(...components.map((component) => component.x));
  const originY = Math.min(...components.map((component) => component.y));
  const pins = pinOwners
    .filter((owner) => components.some((component) => component.id === owner.id))
    .flatMap((owner) => owner.pins);
  const selectedIds = new Set(components.map((component) => component.id));
  const nearPin = (point: EditorPoint, componentId?: string) =>
    componentId ? selectedIds.has(componentId) :
      pins.some((pin) => Math.hypot(pin.x - point.x, pin.y - point.y) <= threshold);
  const groupCounts = new Map<string, number>();
  for (const component of components)
    if (component.groupId) groupCounts.set(component.groupId,
      (groupCounts.get(component.groupId) ?? 0) + 1);
  const network = clipboardNetwork(wires, junctions, nearPin, threshold);
  const clippedWires = network.wires.flatMap((wire) => {
    const points: EditorPoint[] = [];
    for (let index = 0; index + 1 < wire.points.length; index += 2)
      points.push({ x: wire.points[index]!, y: wire.points[index + 1]! });
    return [
      {
        sourceId: wire.id,
        points: points.map((point) => ({ dx: point.x - originX, dy: point.y - originY })),
        options: {
          ...(wire.bitWidth === undefined ? {} : { bitWidth: wire.bitWidth }),
          ...(wire.label === undefined ? {} : { label: wire.label }),
          ...(wire.layerId === undefined ? {} : { layerId: wire.layerId }),
          ...(wire.start ? { start: { ...wire.start } } : {}),
          ...(wire.end ? { end: { ...wire.end } } : {}),
          ...(wire.busTap ? { busTap: { ...wire.busTap } } : {}),
        },
      },
    ];
  });
  return {
    comps: components.map((component) => ({
      sourceId: component.id,
      typeId: component.typeId,
      dx: component.x - originX,
      dy: component.y - originY,
      ...(component.label ? { label: component.label } : {}),
      ...(component.variant && component.variant !== "default"
        ? { variant: component.variant }
        : {}),
      ...(component.rotation ? { rotation: component.rotation as 0 | 90 | 180 | 270 } : {}),
      ...(component.inputValue ? { inputValue: component.inputValue } : {}),
      ...(component.refCircuitId ? { refCircuitId: component.refCircuitId } : {}),
      ...(component.code === undefined ? {} : { code: component.code }),
      ...(component.layerId === undefined ? {} : { layerId: component.layerId }),
      ...(component.groupId && (groupCounts.get(component.groupId) ?? 0) > 1
        ? { groupId: component.groupId } : {}),
    })),
    wires: clippedWires,
    junctions: network.junctions.map((junction) => ({
      sourceId: junction.id,
      dx: junction.x - originX,
      dy: junction.y - originY,
      wireIds: [...junction.wireIds],
    })),
    originX,
    originY,
  };
}

export function pasteSelectionCommands(
  clipboard: SelectionClipboard,
  base: EditorPoint,
): { commands: AtomicEditorCommand[]; componentIds: ComponentId[] } {
  const componentIds: ComponentId[] = [];
  const copiedIds = new Map<string, ComponentId>();
  const copiedGroups = new Map<string, string>();
  const commands: AtomicEditorCommand[] = clipboard.comps.map((item) => {
    const id = createComponentId();
    componentIds.push(id);
    if (item.sourceId) copiedIds.set(item.sourceId, id);
    if (item.groupId && !copiedGroups.has(item.groupId))
      copiedGroups.set(item.groupId, `g_${createComponentId()}`);
    return {
      type: "component.place",
      typeId: item.typeId,
      position: { x: base.x + item.dx, y: base.y + item.dy },
      options: {
        id,
        ...(item.label ? { label: item.label } : {}),
        ...(item.variant ? { variant: item.variant } : {}),
        ...(item.rotation ? { rotation: item.rotation } : {}),
        ...(item.inputValue ? { inputValue: item.inputValue } : {}),
        ...(item.refCircuitId ? { refCircuitId: item.refCircuitId } : {}),
        ...(item.code === undefined ? {} : { code: item.code }),
        ...(item.layerId === undefined ? {} : { layerId: item.layerId }),
        ...(item.groupId ? { groupId: copiedGroups.get(item.groupId)! } : {}),
      },
    };
  });
  const copiedWires = new Map<string, WireId>();
  for (const wire of clipboard.wires) {
    if (wire.points.length < 2) continue;
    const { start, end, ...options } = wire.options ?? {};
    const remap = (endpoint: EditorWireEndpoint | undefined) => {
      const componentId = endpoint && copiedIds.get(endpoint.componentId);
      return endpoint && componentId ? { ...endpoint, componentId } : undefined;
    };
    const copiedStart = remap(start);
    const copiedEnd = remap(end);
    const id = createWireId();
    if (wire.sourceId) copiedWires.set(wire.sourceId, id);
    commands.push({
      type: "wire.add",
      points: wire.points.map((point) => ({ x: base.x + point.dx, y: base.y + point.dy })),
      options: {
        ...options,
        id,
        ...(copiedStart ? { start: copiedStart } : {}),
        ...(copiedEnd ? { end: copiedEnd } : {}),
      },
    });
  }
  for (const junction of clipboard.junctions ?? []) {
    const wireIds = junction.wireIds.flatMap((id) => copiedWires.get(id) ?? []);
    if (wireIds.length)
      commands.push({
        type: "junction.add",
        id: createJunctionId(),
        position: { x: base.x + junction.dx, y: base.y + junction.dy },
        wireIds,
      });
  }
  return { commands, componentIds };
}

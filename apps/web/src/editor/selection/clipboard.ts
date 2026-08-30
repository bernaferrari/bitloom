import { createComponentId, createWireId, type ComponentId } from "@signal-foundry/core";
import type { AtomicEditorCommand } from "../document/commands";
import type { EditorPoint, SelectableWire } from "./geometry";
import type { PinOwner } from "./connectivity";

export type SelectionClipboard = {
  comps: {
    typeId: string;
    dx: number;
    dy: number;
    label?: string;
    variant?: string;
    rotation?: 0 | 90 | 180 | 270;
    inputValue?: string;
    refCircuitId?: string;
  }[];
  wires: { points: { dx: number; dy: number }[] }[];
  originX: number;
  originY: number;
};
export type ClipboardComponent = Readonly<{
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  rotation?: number;
  inputValue?: string;
  refCircuitId?: string;
}>;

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
  wires: readonly SelectableWire[],
  pinOwners: readonly PinOwner[],
  threshold: number,
): SelectionClipboard | null {
  if (!components.length) return null;
  const originX = Math.min(...components.map((component) => component.x));
  const originY = Math.min(...components.map((component) => component.y));
  const pins = pinOwners
    .filter((owner) => components.some((component) => component.id === owner.id))
    .flatMap((owner) => owner.pins);
  const nearPin = (point: EditorPoint) =>
    pins.some((pin) => Math.hypot(pin.x - point.x, pin.y - point.y) <= threshold);
  const clippedWires = wires.flatMap((wire) => {
    const points: EditorPoint[] = [];
    for (let index = 0; index + 1 < wire.points.length; index += 2)
      points.push({ x: wire.points[index]!, y: wire.points[index + 1]! });
    if (points.length < 2 || !nearPin(points[0]!) || !nearPin(points[points.length - 1]!))
      return [];
    return [{ points: points.map((point) => ({ dx: point.x - originX, dy: point.y - originY })) }];
  });
  return {
    comps: components.map((component) => ({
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
    })),
    wires: clippedWires,
    originX,
    originY,
  };
}

export function pasteSelectionCommands(
  clipboard: SelectionClipboard,
  base: EditorPoint,
): { commands: AtomicEditorCommand[]; componentIds: ComponentId[] } {
  const componentIds: ComponentId[] = [];
  const commands: AtomicEditorCommand[] = clipboard.comps.map((item) => {
    const id = createComponentId();
    componentIds.push(id);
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
      },
    };
  });
  for (const wire of clipboard.wires) {
    if (wire.points.length < 2) continue;
    commands.push({
      type: "wire.add",
      points: wire.points.map((point) => ({ x: base.x + point.dx, y: base.y + point.dy })),
      options: { id: createWireId() },
    });
  }
  return { commands, componentIds };
}

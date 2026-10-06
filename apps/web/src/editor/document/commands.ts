import type { EditorPoint } from "../selection/geometry";
import type { ComponentId, JunctionId, WireId } from "@signal-foundry/core";

export type EditorWireEndpoint = Readonly<{
  componentId: ComponentId;
  pinId: string;
  role: "source" | "target" | "inout";
}>;

export type EditorWireBusTap = Readonly<{
  sourceWidth: number;
  offset: number;
  width: number;
}>;

export type PlaceComponentOptions = Readonly<{
  id?: ComponentId;
  rotation?: 0 | 90 | 180 | 270;
  label?: string;
  variant?: string;
  locked?: boolean;
  groupId?: string;
  refCircuitId?: string;
  code?: string;
  inputValue?: string;
  layerId?: string;
  origin?: string;
}>;

export type AddWireOptions = Readonly<{
  id?: WireId;
  origin?: string;
  bitWidth?: number;
  label?: string;
  layerId?: string;
  start?: EditorWireEndpoint;
  end?: EditorWireEndpoint;
  junctionIds?: readonly JunctionId[];
  busTap?: EditorWireBusTap;
}>;
export type WireFields = Readonly<{
  points?: readonly EditorPoint[];
  bitWidth?: number | null;
  label?: string;
  layerId?: string;
  start?: EditorWireEndpoint;
  end?: EditorWireEndpoint;
  junctionIds?: readonly JunctionId[];
  busTap?: EditorWireBusTap | null;
}>;
export type ComponentFields = Readonly<{
  typeId?: string;
  x?: number;
  y?: number;
  rotation?: 0 | 90 | 180 | 270;
  label?: string;
  variant?: string;
  locked?: boolean;
  layerId?: string;
  groupId?: string;
  refCircuitId?: string;
  zIndex?: number;
  code?: string;
  inputValue?: string;
}>;

export type PlaceComponentCommand = Readonly<{
  type: "component.place";
  typeId: string;
  position: EditorPoint;
  options?: PlaceComponentOptions;
}>;
export type MoveComponentCommand = Readonly<{
  type: "component.move";
  id: ComponentId;
  position: EditorPoint;
  origin?: string;
}>;
export type DeleteComponentCommand = Readonly<{
  type: "component.delete";
  id: ComponentId;
  origin?: string;
}>;
export type UpdateComponentCommand = Readonly<{
  type: "component.update";
  id: ComponentId;
  fields: ComponentFields;
  origin?: string;
}>;
export type AddWireCommand = Readonly<{
  type: "wire.add";
  points: readonly EditorPoint[];
  options?: AddWireOptions;
}>;
export type DeleteWireCommand = Readonly<{ type: "wire.delete"; id: WireId; origin?: string }>;
export type UpdateWireCommand = Readonly<{
  type: "wire.update";
  id: WireId;
  fields: WireFields;
  origin?: string;
}>;
export type AddJunctionCommand = Readonly<{
  type: "junction.add";
  position: EditorPoint;
  wireIds?: readonly WireId[];
  id?: JunctionId;
  origin?: string;
}>;
export type MoveJunctionCommand = Readonly<{
  type: "junction.move";
  id: JunctionId;
  position: EditorPoint;
  origin?: string;
}>;
export type DeleteJunctionCommand = Readonly<{
  type: "junction.delete";
  id: JunctionId;
  origin?: string;
}>;
export type EditorCircuitLayer = Readonly<{
  id: string;
  name: string;
  visible: boolean;
  locked?: boolean;
  color?: string;
  z?: number;
}>;
export type MergeLayersCommand = Readonly<{
  type: "layers.merge";
  layers: readonly EditorCircuitLayer[];
  origin?: string;
}>;
export type AtomicEditorCommand =
  | MergeLayersCommand
  | PlaceComponentCommand
  | MoveComponentCommand
  | DeleteComponentCommand
  | UpdateComponentCommand
  | AddWireCommand
  | UpdateWireCommand
  | DeleteWireCommand
  | AddJunctionCommand
  | MoveJunctionCommand
  | DeleteJunctionCommand;
export type BatchEditorCommand = Readonly<{
  type: "batch";
  commands: readonly AtomicEditorCommand[];
  origin?: string;
}>;
export type EditorCommand = AtomicEditorCommand | BatchEditorCommand;

export type EditorCommandPorts = Readonly<{
  placeComponent: (
    typeId: string,
    position: EditorPoint,
    options?: PlaceComponentOptions,
  ) => ComponentId;
  moveComponent: (id: ComponentId, position: EditorPoint, origin?: string) => void;
  deleteComponent: (id: ComponentId, origin?: string) => void;
  updateComponent: (id: ComponentId, fields: ComponentFields, origin?: string) => void;
  addWire: (points: readonly EditorPoint[], options?: AddWireOptions) => WireId;
  updateWire: (id: WireId, fields: WireFields, origin?: string) => void;
  deleteWire: (id: WireId, origin?: string) => void;
  addJunction: (
    position: EditorPoint,
    wireIds?: readonly WireId[],
    id?: JunctionId,
    origin?: string,
  ) => JunctionId;
  moveJunction: (id: JunctionId, position: EditorPoint, origin?: string) => void;
  deleteJunction: (id: JunctionId, origin?: string) => void;
  mergeLayers?: (layers: readonly EditorCircuitLayer[], origin?: string) => void;
  transact: (origin: string, run: () => void) => void;
}>;
export type EditorCommandHistory = Readonly<{ stopCapturing: () => void }>;

export function dispatchEditorCommand(
  command: PlaceComponentCommand,
  ports: EditorCommandPorts,
): ComponentId;
export function dispatchEditorCommand(command: AddWireCommand, ports: EditorCommandPorts): WireId;
export function dispatchEditorCommand(
  command: AddJunctionCommand,
  ports: EditorCommandPorts,
): JunctionId;
export function dispatchEditorCommand(
  command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>,
  ports: EditorCommandPorts,
): void;
export function dispatchEditorCommand(
  command: EditorCommand,
  ports: EditorCommandPorts,
): ComponentId | WireId | JunctionId | void;
export function dispatchEditorCommand(
  command: EditorCommand,
  ports: EditorCommandPorts,
): ComponentId | WireId | JunctionId | void {
  switch (command.type) {
    case "layers.merge":
      if (!ports.mergeLayers) throw new Error("Layer merge adapter unavailable");
      return ports.mergeLayers(command.layers, command.origin);
    case "component.place":
      return ports.placeComponent(command.typeId, command.position, command.options);
    case "component.move":
      ports.moveComponent(command.id, command.position, command.origin);
      return;
    case "component.delete":
      ports.deleteComponent(command.id, command.origin);
      return;
    case "component.update":
      ports.updateComponent(command.id, command.fields, command.origin);
      return;
    case "wire.add":
      return ports.addWire(command.points, command.options);
    case "wire.update":
      ports.updateWire(command.id, command.fields, command.origin);
      return;
    case "wire.delete":
      ports.deleteWire(command.id, command.origin);
      return;
    case "junction.add":
      return ports.addJunction(command.position, command.wireIds, command.id, command.origin);
    case "junction.move":
      ports.moveJunction(command.id, command.position, command.origin);
      return;
    case "junction.delete":
      ports.deleteJunction(command.id, command.origin);
      return;
    case "batch":
      ports.transact(command.origin ?? "local", () => {
        for (const child of command.commands) dispatchAtomicEditorCommand(child, ports);
      });
      return;
  }
}

export function dispatchUndoableEditorCommand(
  command: PlaceComponentCommand,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): ComponentId;
export function dispatchUndoableEditorCommand(
  command: AddWireCommand,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): WireId;
export function dispatchUndoableEditorCommand(
  command: AddJunctionCommand,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): JunctionId;
export function dispatchUndoableEditorCommand(
  command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): void;
export function dispatchUndoableEditorCommand(
  command: EditorCommand,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): ComponentId | WireId | JunctionId | void;
export function dispatchUndoableEditorCommand(
  command: EditorCommand,
  ports: EditorCommandPorts,
  history: EditorCommandHistory,
): ComponentId | WireId | JunctionId | void {
  history.stopCapturing();
  try {
    return dispatchEditorCommand(command, ports);
  } finally {
    history.stopCapturing();
  }
}

function dispatchAtomicEditorCommand(
  command: AtomicEditorCommand,
  ports: EditorCommandPorts,
): ComponentId | WireId | JunctionId | void {
  switch (command.type) {
    case "layers.merge":
      if (!ports.mergeLayers) throw new Error("Layer merge adapter unavailable");
      return ports.mergeLayers(command.layers, command.origin);
    case "component.place":
      return ports.placeComponent(command.typeId, command.position, command.options);
    case "component.move":
      return ports.moveComponent(command.id, command.position, command.origin);
    case "component.delete":
      return ports.deleteComponent(command.id, command.origin);
    case "component.update":
      return ports.updateComponent(command.id, command.fields, command.origin);
    case "wire.add":
      return ports.addWire(command.points, command.options);
    case "wire.update":
      return ports.updateWire(command.id, command.fields, command.origin);
    case "wire.delete":
      return ports.deleteWire(command.id, command.origin);
    case "junction.add":
      return ports.addJunction(command.position, command.wireIds, command.id, command.origin);
    case "junction.move":
      return ports.moveJunction(command.id, command.position, command.origin);
    case "junction.delete":
      return ports.deleteJunction(command.id, command.origin);
  }
}

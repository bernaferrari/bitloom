import type { EditorPoint } from "../selection/geometry";

export type PlaceComponentOptions = Readonly<{
  label?: string;
  variant?: string;
  locked?: boolean;
  groupId?: string;
  refCircuitId?: string;
  code?: string;
  layerId?: string;
  origin?: string;
}>;

export type AddWireOptions = Readonly<{
  origin?: string;
  bitWidth?: number;
  label?: string;
  layerId?: string;
}>;

export type EditorCommand =
  | Readonly<{ type: "component.place"; typeId: string; position: EditorPoint; options?: PlaceComponentOptions }>
  | Readonly<{ type: "component.move"; id: string; position: EditorPoint; origin?: string }>
  | Readonly<{ type: "component.delete"; id: string; origin?: string }>
  | Readonly<{ type: "wire.add"; points: readonly EditorPoint[]; options?: AddWireOptions }>
  | Readonly<{ type: "wire.delete"; id: string; origin?: string }>;

export type EditorCommandPorts = Readonly<{
  placeComponent: (typeId: string, position: EditorPoint, options?: PlaceComponentOptions) => string;
  moveComponent: (id: string, position: EditorPoint, origin?: string) => void;
  deleteComponent: (id: string, origin?: string) => void;
  addWire: (points: readonly EditorPoint[], options?: AddWireOptions) => string;
  deleteWire: (id: string, origin?: string) => void;
}>;

export function dispatchEditorCommand(command: EditorCommand, ports: EditorCommandPorts): string | null {
  switch (command.type) {
    case "component.place":
      return ports.placeComponent(command.typeId, command.position, command.options);
    case "component.move":
      ports.moveComponent(command.id, command.position, command.origin);
      return null;
    case "component.delete":
      ports.deleteComponent(command.id, command.origin);
      return null;
    case "wire.add":
      return ports.addWire(command.points, command.options);
    case "wire.delete":
      ports.deleteWire(command.id, command.origin);
      return null;
  }
}

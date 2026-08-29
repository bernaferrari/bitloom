import type { ComponentId, WireId } from "@signal-foundry/core";
import type { YComponent, YWire } from "@signal-foundry/collab";
import type {
  AddWireCommand,
  AddWireOptions,
  ComponentFields,
  EditorCommand,
  PlaceComponentCommand,
  PlaceComponentOptions,
  AtomicEditorCommand,
} from "../document/commands";
import type { EditorPoint } from "../selection/geometry";

type MissionCommandDispatcher = {
  (command: PlaceComponentCommand): ComponentId | null;
  (command: AddWireCommand): WireId | null;
  (command: Exclude<EditorCommand, PlaceComponentCommand | AddWireCommand>): void;
};

export type MissionActionPorts = Readonly<{
  readComponents: () => YComponent[];
  readWires: () => YWire[];
  dispatch: MissionCommandDispatcher;
}>;

export type MissionPlacement = Readonly<{
  typeId: string;
  x: number;
  y: number;
  options?: PlaceComponentOptions;
}>;

export function dispatchMissionBatch(
  ports: MissionActionPorts,
  commands: readonly AtomicEditorCommand[],
  origin = "local",
): void {
  if (commands.length > 0) ports.dispatch({ type: "batch", commands, origin });
}

export function placeMissionComponents(
  ports: MissionActionPorts,
  placements: readonly MissionPlacement[],
): void {
  dispatchMissionBatch(
    ports,
    placements.map((placement) => ({
      type: "component.place",
      typeId: placement.typeId,
      position: { x: placement.x, y: placement.y },
      ...(placement.options ? { options: placement.options } : {}),
    })),
  );
}

export function addMissionWires(
  ports: MissionActionPorts,
  wires: readonly (readonly EditorPoint[] | readonly number[])[],
): void {
  const commands: AtomicEditorCommand[] = wires.map((points) => ({
    type: "wire.add",
    points: normalizeWirePoints(points),
  }));
  dispatchMissionBatch(ports, commands);
}

export function placeMissionComponent(
  ports: MissionActionPorts,
  typeId: string,
  position: EditorPoint,
  options?: PlaceComponentOptions,
): ComponentId | null {
  return ports.dispatch({
    type: "component.place",
    typeId,
    position,
    ...(options ? { options } : {}),
  });
}

export function addMissionWire(
  ports: MissionActionPorts,
  points: readonly EditorPoint[] | readonly number[],
  options?: AddWireOptions,
): WireId | null {
  const normalized = normalizeWirePoints(points);
  return ports.dispatch({ type: "wire.add", points: normalized, ...(options ? { options } : {}) });
}

function normalizeWirePoints(
  points: readonly EditorPoint[] | readonly number[],
): readonly EditorPoint[] {
  return typeof points[0] === "number"
    ? (points as readonly number[]).reduce<EditorPoint[]>((result, coordinate, index, flat) => {
        if (index % 2 === 0) result.push({ x: coordinate, y: flat[index + 1] ?? 0 });
        return result;
      }, [])
    : (points as readonly EditorPoint[]);
}

export function updateMissionComponent(
  ports: MissionActionPorts,
  id: ComponentId,
  fields: ComponentFields,
): void {
  ports.dispatch({ type: "component.update", id, fields });
}

export function deleteMissionComponent(ports: MissionActionPorts, id: ComponentId): void {
  ports.dispatch({ type: "component.delete", id });
}

export function deleteMissionWire(ports: MissionActionPorts, id: WireId): void {
  ports.dispatch({ type: "wire.delete", id });
}

import type { EditorPoint } from "../selection/geometry";
import type {
  BatchEditorCommand,
  EditorCircuitLayer,
  EditorWireBusTap,
  EditorWireEndpoint,
} from "../document/commands";
import type { ComponentId, JunctionId, WireId } from "@signal-foundry/core";

export type GeneratedPart = Readonly<{
  id?: ComponentId;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  rotation?: 0 | 90 | 180 | 270;
  variant?: string;
  locked?: boolean;
  refCircuitId?: string;
  zIndex?: number;
  code?: string;
  inputValue?: string;
  layerId?: string;
  groupId?: string;
}>;

export type GeneratedWire = Readonly<{
  id?: WireId;
  junctionIds?: readonly JunctionId[];
  busTap?: EditorWireBusTap;
  points: readonly EditorPoint[];
  start?: EditorWireEndpoint;
  end?: EditorWireEndpoint;
  label?: string;
  bitWidth?: number;
  layerId?: string;
}>;

export type GeneratedPlacement = Readonly<{
  components: readonly GeneratedPart[];
  wires: readonly GeneratedWire[];
  junctions?: readonly { id: JunctionId; x: number; y: number; wireIds: readonly WireId[] }[];
  layers?: readonly EditorCircuitLayer[];
}>;

/** Turn compiler-generated board geometry into one undoable editor action. */
export function generatedPlacementCommand(
  placement: GeneratedPlacement,
  options: Readonly<{ layerId?: string; origin?: string }> = {},
): BatchEditorCommand {
  const layerId = options.layerId;
  const origin = options.origin;
  return {
    type: "batch",
    ...(origin ? { origin } : {}),
    commands: [
      ...(placement.layers?.length
        ? [
            {
              type: "layers.merge" as const,
              layers: placement.layers,
              ...(origin ? { origin } : {}),
            },
          ]
        : []),
      ...placement.components.map((part) => ({
        type: "component.place" as const,
        typeId: part.typeId,
        position: { x: part.x, y: part.y },
        options: {
          ...(part.id ? { id: part.id } : {}),
          ...(part.groupId ? { groupId: part.groupId } : {}),
          ...(part.label ? { label: part.label } : {}),
          ...(part.rotation === undefined ? {} : { rotation: part.rotation }),
          ...(part.variant ? { variant: part.variant } : {}),
          ...(part.locked === undefined ? {} : { locked: part.locked }),
          ...(part.refCircuitId ? { refCircuitId: part.refCircuitId } : {}),
          ...(part.zIndex === undefined ? {} : { zIndex: part.zIndex }),
          ...(part.code ? { code: part.code } : {}),
          ...(part.inputValue ? { inputValue: part.inputValue } : {}),
          ...(part.layerId ? { layerId: part.layerId } : {}),
          ...(layerId ? { layerId } : {}),
          ...(origin ? { origin } : {}),
        },
      })),
      ...placement.wires
        .filter((wire) => wire.points.length >= 2)
        .map((wire) => ({
          type: "wire.add" as const,
          points: wire.points,
          options: {
            ...(wire.id ? { id: wire.id } : {}),
            ...(wire.junctionIds?.length ? { junctionIds: wire.junctionIds } : {}),
            ...(wire.busTap ? { busTap: wire.busTap } : {}),
            ...(wire.start ? { start: wire.start } : {}),
            ...(wire.end ? { end: wire.end } : {}),
            ...(wire.label ? { label: wire.label } : {}),
            ...(wire.bitWidth === undefined ? {} : { bitWidth: wire.bitWidth }),
            ...(wire.layerId ? { layerId: wire.layerId } : {}),
            ...(layerId ? { layerId } : {}),
            ...(origin ? { origin } : {}),
          },
        })),
      ...(placement.junctions ?? []).map((junction) => ({
        type: "junction.add" as const,
        id: junction.id,
        position: { x: junction.x, y: junction.y },
        wireIds: junction.wireIds,
        ...(origin ? { origin } : {}),
      })),
    ],
  };
}

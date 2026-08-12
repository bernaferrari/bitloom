import type { EditorPoint } from "../selection/geometry";
import type { BatchEditorCommand } from "../document/commands";

export type GeneratedPart = Readonly<{
  typeId: string;
  x: number;
  y: number;
  label?: string;
  code?: string;
}>;

export type GeneratedWire = Readonly<{
  points: readonly EditorPoint[];
  label?: string;
  bitWidth?: number;
}>;

export type GeneratedPlacement = Readonly<{
  components: readonly GeneratedPart[];
  wires: readonly GeneratedWire[];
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
      ...placement.components.map((part) => ({
        type: "component.place" as const,
        typeId: part.typeId,
        position: { x: part.x, y: part.y },
        options: {
          ...(part.label ? { label: part.label } : {}),
          ...(part.code ? { code: part.code } : {}),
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
            ...(wire.label ? { label: wire.label } : {}),
            ...(wire.bitWidth === undefined ? {} : { bitWidth: wire.bitWidth }),
            ...(layerId ? { layerId } : {}),
            ...(origin ? { origin } : {}),
          },
        })),
    ],
  };
}

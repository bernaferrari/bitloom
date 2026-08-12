import type { CpuFactory } from "../../lib/cpuFactoriesMulti";
import type { BatchEditorCommand } from "../document/commands";

/** Convert a teaching factory sheet into one atomic document action. */
export function factoryPlacementCommand(factory: CpuFactory, layerId: string): BatchEditorCommand {
  return {
    type: "batch",
    commands: [
      ...factory.blocks.map((block) => ({
        type: "component.place" as const,
        typeId: block.typeId,
        position: { x: block.x, y: block.y },
        options: {
          layerId,
          ...(block.label ? { label: block.label } : {}),
          ...(block.typeId === "C-CODE" && block.code ? { code: block.code } : {}),
        },
      })),
      ...factory.wires
        .filter((wire) => wire.points.length >= 2)
        .map((wire) => ({
          type: "wire.add" as const,
          points: wire.points,
          options: {
            layerId,
            ...(wire.label ? { label: wire.label } : {}),
          },
        })),
    ],
  };
}

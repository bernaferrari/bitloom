import type { ComponentId, JunctionId, WireId } from "@signal-foundry/core";
import type { BatchEditorCommand } from "../document/commands";

/** Clear a circuit without leaving dangling persisted junction references. */
export function clearCircuitCommand(
  input: Readonly<{
    componentIds: readonly string[];
    wireIds: readonly string[];
    junctionIds?: readonly string[];
  }>,
): BatchEditorCommand {
  return {
    type: "batch",
    commands: [
      ...(input.junctionIds ?? []).map((id) => ({
        type: "junction.delete" as const,
        id: id as JunctionId,
      })),
      ...input.wireIds.map((id) => ({ type: "wire.delete" as const, id: id as WireId })),
      ...input.componentIds.map((id) => ({
        type: "component.delete" as const,
        id: id as ComponentId,
      })),
    ],
  };
}

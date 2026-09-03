import type { CircuitBinding } from "@signal-foundry/collab";
import { listComponents, listWires } from "@signal-foundry/collab";
import type { BatchEditorCommand } from "./document/commands";

export function clearAndSeedPlayBeatTwo(
  binding: CircuitBinding | undefined,
  dispatch: (command: BatchEditorCommand) => void,
  seed: () => void,
): void {
  if (!binding) return;
  dispatch({
    type: "batch",
    commands: [
      ...listComponents(binding).map((c) => ({ type: "component.delete" as const, id: c.id })),
      ...listWires(binding).map((w) => ({ type: "wire.delete" as const, id: w.id })),
    ],
  });
  queueMicrotask(seed);
}

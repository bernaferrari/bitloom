import type { BatchEditorCommand } from "../document/commands";
import { createComponentId } from "@signal-foundry/core";

/** The canonical first-light board is a document command, not a view-side mutation. */
export function firstLightSeedCommand(): BatchEditorCommand {
  const input = createComponentId();
  const inverter = createComponentId();
  const output = createComponentId();
  return {
    type: "batch",
    commands: [
      {
        type: "component.place",
        typeId: "C-INPUT",
        position: { x: 200, y: 260 },
        options: { id: input, label: "A" },
      },
      {
        type: "component.place",
        typeId: "C-NOT",
        position: { x: 360, y: 260 },
        options: { id: inverter },
      },
      {
        type: "component.place",
        typeId: "C-OUTPUT",
        position: { x: 520, y: 260 },
        options: { id: output, label: "Y" },
      },
      {
        type: "wire.add",
        points: [
          { x: 228, y: 274 },
          { x: 360, y: 274 },
        ],
        options: {
          start: { componentId: input, pinId: "y", role: "source" },
          end: { componentId: inverter, pinId: "a", role: "target" },
        },
      },
      {
        type: "wire.add",
        points: [
          { x: 400, y: 274 },
          { x: 520, y: 274 },
        ],
        options: {
          start: { componentId: inverter, pinId: "y", role: "source" },
          end: { componentId: output, pinId: "a", role: "target" },
        },
      },
    ],
  };
}

import type { BatchEditorCommand } from "../document/commands";

/** The canonical first-light board is a document command, not a view-side mutation. */
export function firstLightSeedCommand(): BatchEditorCommand {
  return {
    type: "batch",
    commands: [
      {
        type: "component.place",
        typeId: "C-INPUT",
        position: { x: 200, y: 260 },
        options: { label: "A" },
      },
      { type: "component.place", typeId: "C-NOT", position: { x: 360, y: 260 } },
      {
        type: "component.place",
        typeId: "C-OUTPUT",
        position: { x: 520, y: 260 },
        options: { label: "Y" },
      },
      {
        type: "wire.add",
        points: [
          { x: 228, y: 274 },
          { x: 360, y: 274 },
        ],
      },
      {
        type: "wire.add",
        points: [
          { x: 400, y: 274 },
          { x: 520, y: 274 },
        ],
      },
    ],
  };
}

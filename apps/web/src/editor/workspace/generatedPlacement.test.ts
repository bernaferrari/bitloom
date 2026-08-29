import { describe, expect, it } from "vitest";
import { generatedPlacementCommand } from "./generatedPlacement";

describe("generated placement command", () => {
  it("preserves labels, widths, and layer in one batch", () => {
    expect(
      generatedPlacementCommand(
        {
          components: [{ typeId: "C-XOR", x: 20, y: 30, label: "sum" }],
          wires: [
            {
              points: [
                { x: 1, y: 2 },
                { x: 3, y: 4 },
              ],
              label: "A",
              bitWidth: 4,
            },
          ],
        },
        { layerId: "L2" },
      ),
    ).toEqual({
      type: "batch",
      commands: [
        {
          type: "component.place",
          typeId: "C-XOR",
          position: { x: 20, y: 30 },
          options: { label: "sum", layerId: "L2" },
        },
        {
          type: "wire.add",
          points: [
            { x: 1, y: 2 },
            { x: 3, y: 4 },
          ],
          options: { label: "A", bitWidth: 4, layerId: "L2" },
        },
      ],
    });
  });
});

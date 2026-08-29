import { describe, expect, it } from "vitest";
import { firstLightSeedCommand } from "./starterCircuit";

describe("first-light starter command", () => {
  it("is one deterministic, undoable document batch", () => {
    expect(firstLightSeedCommand()).toEqual({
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
    });
  });
});

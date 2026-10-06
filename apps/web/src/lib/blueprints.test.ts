import { beforeEach, describe, expect, it } from "vitest";
import { buildBlueprintPlacement, listBlueprints, type Blueprint } from "./blueprints";

describe("blueprint placement", () => {
  beforeEach(() => localStorage.clear());

  it("normalizes legacy records that predate rotation", () => {
    localStorage.setItem(
      "circuit-studio.blueprints.v1",
      JSON.stringify([
        {
          id: "legacy",
          name: "Legacy",
          createdAt: "2026-01-01T00:00:00.000Z",
          components: [{ typeId: "C-NOT", x: 0, y: 0 }],
          wires: [],
        },
      ]),
    );
    expect(listBlueprints()[0]?.components[0]?.rotation).toBe(0);
  });

  it("carries semantic component and wire fields into a stamped placement", () => {
    const blueprint: Blueprint = {
      id: "semantic",
      name: "Semantic",
      createdAt: "2026-01-01T00:00:00.000Z",
      components: [
        {
          typeId: "C-CODE",
          x: 12,
          y: 24,
          rotation: 90,
          label: "Logic",
          variant: "wide",
          locked: true,
          refCircuitId: "child",
          zIndex: 7,
          code: "def f(a) -> (y):\n  y = not a\n",
          layerId: "L2",
        },
      ],
      wires: [{ points: [0, 0, 40, 0], bitWidth: 4, label: "result", layerId: "L2" }],
    };

    const placement = buildBlueprintPlacement(blueprint, { x: 100, y: 200 });
    expect(placement.components[0]).toMatchObject({
      x: 112,
      y: 224,
      rotation: 90,
      locked: true,
      refCircuitId: "child",
      zIndex: 7,
      layerId: "L2",
    });
    expect(placement.wires[0]).toEqual({
      id: expect.stringMatching(/^cs_/),
      points: [100, 200, 140, 200],
      bitWidth: 4,
      label: "result",
      layerId: "L2",
    });
  });
});

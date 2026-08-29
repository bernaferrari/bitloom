import { describe, expect, it } from "vitest";
import { fromProjectCircuit, toProjectCircuit, type LiveCircuitSnapshot } from "./projectSnapshot";

describe("project circuit snapshot fallback", () => {
  it("round-trips component identity, placement, properties, and wire geometry", () => {
    const live: LiveCircuitSnapshot = {
      circuitId: "c1",
      name: "Main",
      components: [
        {
          id: "part-1" as LiveCircuitSnapshot["components"][number]["id"],
          typeId: "C-NOT",
          x: 24,
          y: 48,
          rotation: 90,
          label: "invert",
          variant: "compact",
          locked: true,
          zIndex: 3,
          layerId: "L1",
          code: "Y=!A",
          inputValue: "10XZ",
        },
      ],
      wires: [
        {
          id: "wire-1" as LiveCircuitSnapshot["wires"][number]["id"],
          points: [1, 2, 30, 40],
          label: "result",
          bitWidth: 4,
          layerId: "L1",
        },
      ],
    };

    expect(fromProjectCircuit(toProjectCircuit(live))).toEqual(live);
  });
});

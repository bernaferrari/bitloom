import { describe, expect, it } from "vitest";
import { fromProjectCircuit, toProjectCircuit, type LiveCircuitSnapshot } from "./projectSnapshot";

describe("project circuit snapshot fallback", () => {
  it("keeps normalized wire endpoints instead of requiring legacy property mirrors", () => {
    const circuit = {
      id: "c1" as never,
      name: "Main",
      components: [],
      wires: [
        {
          id: "wire-1" as never,
          points: [
            { x: 1, y: 2 },
            { x: 3, y: 4 },
          ],
          start: { componentId: "source" as never, pinId: "y", role: "source" as const },
          end: { componentId: "target" as never, pinId: "a", role: "target" as const },
          junctionIds: ["junction" as never],
        },
      ],
    };

    expect(fromProjectCircuit(circuit).wires[0]).toMatchObject({
      start: { componentId: "source", pinId: "y", role: "source" },
      end: { componentId: "target", pinId: "a", role: "target" },
      junctionIds: ["junction"],
    });
  });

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

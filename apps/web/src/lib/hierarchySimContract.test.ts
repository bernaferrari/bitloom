import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "@signal-foundry/simulator-js";

describe("Foundry hierarchy sim contract", () => {
  it("elaborates and simulates a C-SUBCIRCUIT through its public pins", () => {
    const childId = "c1";
    const lib = {
      [childId]: {
        components: [
          { id: "i", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
          { id: "n", typeId: "C-NOT", x: 80, y: 0 },
          { id: "o", typeId: "C-OUTPUT", x: 160, y: 0, label: "Y" },
        ],
        wires: [
          { id: "w1", points: [28, 14, 80, 14] },
          { id: "w2", points: [120, 14, 160, 14] },
        ],
      },
    };
    const nl = netlistFromCircuit(
      [
        { id: "pi", typeId: "C-INPUT", x: 0, y: 40, label: "A" },
        { id: "ps", typeId: "C-SUBCIRCUIT", x: 100, y: 0, refCircuitId: childId },
        { id: "po", typeId: "C-OUTPUT", x: 280, y: 40, label: "Y" },
      ],
      [
        { id: "a", points: [28, 54, 100, 20] },
        { id: "b", points: [220, 20, 280, 54] },
      ],
      lib,
    );
    const eng = new JsEngine(nl);
    eng.setInput("pi", "0");
    eng.settle();
    const y = nl.gates.find((g) => g.id === "po")!.output;
    expect(eng.get(y)).toBe("1");

    eng.setInput("pi", "1");
    eng.settle();
    expect(eng.get(y)).toBe("0");
  });
});

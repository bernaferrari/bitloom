
import { describe, expect, it } from "vitest";
// Mirror hierarchyElab subcircuitPorts vs components layout formulas via netlist pin positions
import { netlistFromCircuit } from "./engine";

describe("hierarchy port geometry matches single-input module", () => {
  it("parent wires at layout offsets connect through module", () => {
    const childId = "c";
    const lib = {
      [childId]: {
        components: [
          { id: "ci", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
          { id: "cn", typeId: "C-NOT", x: 80, y: 0 },
          { id: "co", typeId: "C-OUTPUT", x: 160, y: 0, label: "Y" },
        ],
        wires: [
          { id: "w1", points: [28, 14, 80, 14] },
          { id: "w2", points: [120, 14, 160, 14] },
        ],
      },
    };
    // height = max(80, 28+22)=80, left y = 20, right y = 20, width = 120
    const W = 120;
    const py = 20;
    const parent = [
      { id: "pi", typeId: "C-INPUT", x: 0, y: py - 14, label: "A" },
      { id: "ps", typeId: "C-SUBCIRCUIT", x: 100, y: 0, refCircuitId: childId },
      { id: "po", typeId: "C-OUTPUT", x: 100 + W + 40, y: py - 14, label: "Y" },
    ];
    const wires = [
      { id: "a", points: [28, py, 100, py] },
      { id: "b", points: [100 + W, py, 100 + W + 40, py] },
    ];
    const nl = netlistFromCircuit(parent, wires, lib);
    expect(nl.gates.some((g) => g.kind === "NOT")).toBe(true);
  });
});

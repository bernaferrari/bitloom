
import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "./engine";

describe("hierarchical C-SUBCIRCUIT elaboration", () => {
  it("inverts through a folded module", () => {
    const childId = "child_inv";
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

    const parent = [
      { id: "pi", typeId: "C-INPUT", x: 0, y: 40, label: "A" },
      { id: "ps", typeId: "C-SUBCIRCUIT", x: 100, y: 0, refCircuitId: childId, label: "Inverter" },
      { id: "po", typeId: "C-OUTPUT", x: 280, y: 40, label: "Y" },
    ];
    const wires = [
      { id: "pw1", points: [28, 54, 100, 20] },
      { id: "pw2", points: [220, 20, 280, 54] },
    ];

    const nl = netlistFromCircuit(parent, wires, lib);
    expect(nl.gates.some((g) => g.kind === "NOT")).toBe(true);
    expect(nl.gates.some((g) => g.kind === "INPUT")).toBe(true);
    expect(nl.gates.some((g) => g.id.startsWith("ps/"))).toBe(true);

    const eng = new JsEngine(nl);
    eng.setInput("pi", "0");
    eng.settle();
    const yNode = nl.gates.find((g) => g.kind === "OUTPUT" && g.id === "po")?.output;
    expect(yNode).toBeTruthy();
    expect(eng.get(yNode!)).toBe("1");

    eng.setInput("pi", "1");
    eng.settle();
    expect(eng.get(yNode!)).toBe("0");
  });

  it("guards against cyclic hierarchy", () => {
    const lib = {
      a: {
        components: [{ id: "s", typeId: "C-SUBCIRCUIT", x: 0, y: 0, refCircuitId: "b" }],
        wires: [],
      },
      b: {
        components: [{ id: "s", typeId: "C-SUBCIRCUIT", x: 0, y: 0, refCircuitId: "a" }],
        wires: [],
      },
    };
    const nl = netlistFromCircuit(
      [{ id: "top", typeId: "C-SUBCIRCUIT", x: 0, y: 0, refCircuitId: "a" }],
      [],
      lib,
    );
    expect(Array.isArray(nl.gates)).toBe(true);
  });

  it("uses persisted endpoint metadata before geometry and reports legacy fallback", () => {
    const explicit = netlistFromCircuit(
      [
        { id: "i", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "n", typeId: "C-NOT", x: 100, y: 0 },
        { id: "o", typeId: "C-OUTPUT", x: 200, y: 0 },
      ],
      [
        {
          id: "w1",
          points: [900, 900, 901, 901],
          start: { componentId: "i", pinId: "y", role: "source" },
          end: { componentId: "n", pinId: "a", role: "target" },
        },
        {
          id: "w2",
          points: [902, 902, 903, 903],
          start: { componentId: "n", pinId: "y", role: "source" },
          end: { componentId: "o", pinId: "a", role: "target" },
        },
      ],
    );
    expect(explicit.connectivityMode).toBe("explicit");
    const legacy = netlistFromCircuit(
      [{ id: "i", typeId: "C-INPUT", x: 0, y: 0 }],
      [{ id: "w", points: [28, 14, 100, 14] }],
    );
    expect(legacy.connectivityMode).toBe("legacy-geometry");
  });
});

describe("C-XNOR elaboration", () => {
  it("elaborates XNOR kind from typeId", () => {
    const nl = netlistFromCircuit(
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40 },
        { id: "g", typeId: "C-XNOR", x: 80, y: 10 },
        { id: "y", typeId: "C-OUTPUT", x: 160, y: 20 },
      ],
      [
        { id: "w1", points: [28, 14, 80, 22] },
        { id: "w2", points: [28, 54, 80, 38] },
        { id: "w3", points: [128, 30, 160, 34] },
      ],
    );
    expect(nl.gates.some((g) => g.kind === "XNOR")).toBe(true);
  });
});


import { describe, expect, it } from "vitest";
import { createCircuitDoc, listComponents, listWires } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { childHasIoPorts, promoteFoldPorts } from "./promoteFoldPorts";
import { placeComponent } from "@signal-foundry/collab";
import { JsEngine, netlistFromCircuit } from "@signal-foundry/simulator-js";

describe("promoteFoldPorts", () => {
  it("places labeled parent I/O and wires to subcircuit ports", () => {
    const id = createCircuitId(() => 0.42);
    const binding = createCircuitDoc(id, "Main");
    const origin = { x: 200, y: 100 };
    const subId = placeComponent(binding, "C-SUBCIRCUIT", origin, {
      label: "Inv",
      refCircuitId: "child1",
    }) as string;
    const child = [
      { id: "ci", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "cn", typeId: "C-NOT", x: 80, y: 0 },
      { id: "co", typeId: "C-OUTPUT", x: 160, y: 0, label: "Y" },
    ];
    expect(childHasIoPorts(child)).toBe(true);
    const r = promoteFoldPorts(binding, subId, origin, child);
    expect(r.portIds.length).toBe(2);
    expect(r.wireCount).toBe(2);
    const comps = listComponents(binding);
    expect(comps.some((c) => c.typeId === "C-INPUT" && c.label === "A")).toBe(true);
    expect(comps.some((c) => c.typeId === "C-OUTPUT" && c.label === "Y")).toBe(true);
    expect(listWires(binding).length).toBeGreaterThanOrEqual(2);

    // Folded child + promoted parent ports should elaborate and invert
    const childId = "child1";
    const parentComps = listComponents(binding).map((c) => ({
      id: c.id as string,
      typeId: c.typeId,
      x: c.x,
      y: c.y,
      label: c.label,
      ...(c.refCircuitId !== undefined ? { refCircuitId: c.refCircuitId } : {}),
    }));
    const parentWires = listWires(binding).map((w) => ({ id: w.id as string, points: w.points }));
    const lib = {
      [childId]: {
        components: child,
        wires: [
          { id: "w1", points: [28, 14, 80, 14] },
          { id: "w2", points: [120, 14, 160, 14] },
        ],
      },
    };
    const nl = netlistFromCircuit(parentComps, parentWires, lib);
    expect(nl.gates.some((g) => g.kind === "NOT")).toBe(true);
    const eng = new JsEngine(nl);
    const inG = nl.gates.find((g) => g.kind === "INPUT");
    const outG = nl.gates.find((g) => g.kind === "OUTPUT");
    expect(inG && outG).toBeTruthy();
    eng.setInput(inG!.id, "0");
    eng.settle();
    expect(eng.get(outG!.output)).toBe("1");
    eng.setInput(inG!.id, "1");
    eng.settle();
    expect(eng.get(outG!.output)).toBe("0");
  });
});

import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "./engine";

describe("via multi-layer couple", () => {
  it("unions nets that only meet at a via", () => {
    // A (input) --wire--> via ; via --wire--> Y (output)
    // Even if wires are "on different floors" in the editor, connectivity is XY snap to via pin.
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
      { id: "v", typeId: "C-VIA", x: 100, y: 0 },
      { id: "y", typeId: "C-OUTPUT", x: 200, y: 0, label: "Y" },
    ];
    const wires = [
      // input out pin ~ (28,14) to via center (112,12)
      { id: "w1", points: [28, 14, 112, 12] },
      // via to output in pin (200,14)
      { id: "w2", points: [112, 12, 200, 14] },
    ];
    const nl = netlistFromCircuit(comps as any, wires as any);
    const eng = new JsEngine(nl);
    eng.setInput("a", "1");
    const r = eng.settle();
    // output should see 1 through via junction
    const outGate = nl.gates.find((g) => g.id === "y");
    const node = outGate?.inputs[0] ?? outGate?.output;
    expect(node).toBeTruthy();
    expect(r.values[node!]).toBe("1");
  });
});

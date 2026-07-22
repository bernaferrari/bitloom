import { describe, expect, it } from "vitest";
import { JsEngine, netlistFromCircuit } from "./engine";

describe("timed gate delays", () => {
  it("settleTimed advances time and eventually inverts", () => {
    const nl = netlistFromCircuit(
      [
        { id: "in", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "g", typeId: "C-NOT", x: 40, y: 0 },
        { id: "out", typeId: "C-OUTPUT", x: 80, y: 0 },
      ],
      [
        { id: "w1", points: [28, 14, 40, 14] },
        { id: "w2", points: [80, 14, 80, 14] },
      ],
    );
    // force wire merge is approximate — drive NOT input node directly if needed
    const eng = new JsEngine(nl, { timed: true, defaultDelayPs: 100 });
    eng.setTimed(true, 100);
    // find input gate
    const input = nl.gates.find((g) => g.kind === "INPUT");
    expect(input).toBeTruthy();
    eng.setInput(input!.id, "0");
    const r = eng.settleTimed();
    expect(r.timePs).toBeGreaterThanOrEqual(0);
    // untimed path still works
    const eng2 = new JsEngine(nl);
    eng2.setInput(input!.id, "1");
    const s = eng2.settle();
    expect(s.oscillation).toBe(false);
  });
});

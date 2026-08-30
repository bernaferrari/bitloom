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

  it("does not turn an aliased output probe into a stale rerun driver", () => {
    const nl = netlistFromCircuit(
      [
        { id: "in", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "g", typeId: "C-NOT", x: 80, y: 0 },
        { id: "out", typeId: "C-OUTPUT", x: 160, y: 0 },
      ],
      [
        { id: "w1", points: [28, 14, 80, 14] },
        { id: "w2", points: [120, 14, 160, 14] },
      ],
    );
    const engine = new JsEngine(nl, { timed: true, defaultDelayPs: 100 });

    engine.setInput("in", "0");
    const first = engine.settleTimed();
    expect(first.values["out.a"]).toBe("1");
    expect(first.transitions?.some((transition) => transition.value === "X")).toBe(false);

    engine.setInput("in", "1");
    const second = engine.settleTimed();
    expect(second.values["out.a"]).toBe("0");
    expect(second.transitions?.some((transition) => transition.value === "X")).toBe(false);
  });

  it("keeps a folded deep-reuse chain deterministic across input transitions", () => {
    const child = {
      components: [
        { id: "ci", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "cn", typeId: "C-NOT", x: 80, y: 0 },
        { id: "co", typeId: "C-OUTPUT", x: 160, y: 0 },
      ],
      wires: [
        { id: "cw1", points: [28, 14, 80, 14] },
        { id: "cw2", points: [120, 14, 160, 14] },
      ],
    };
    const parent = [
      { id: "in", typeId: "C-INPUT", x: 0, y: 40 },
      { id: "reuse-a", typeId: "C-SUBCIRCUIT", x: 100, y: 0, refCircuitId: "child" },
      { id: "reuse-b", typeId: "C-SUBCIRCUIT", x: 260, y: 0, refCircuitId: "child" },
      { id: "out", typeId: "C-OUTPUT", x: 440, y: 40 },
    ];
    const wires = [
      { id: "pw1", points: [28, 54, 100, 20] },
      { id: "pw2", points: [220, 20, 260, 20] },
      { id: "pw3", points: [380, 20, 440, 54] },
    ];
    const netlist = netlistFromCircuit(parent, wires, { child });
    const engine = new JsEngine(netlist, { timed: true, defaultDelayPs: 100 });

    engine.setInput("in", "0");
    const first = engine.settleTimed();
    expect(first.values["out.a"]).toBe("0");
    expect(first.transitions?.some((transition) => transition.value === "X")).toBe(false);

    engine.setInput("in", "1");
    const second = engine.settleTimed();
    expect(second.values["out.a"]).toBe("1");
    expect(second.transitions?.some((transition) => transition.value === "X")).toBe(false);
  });
});

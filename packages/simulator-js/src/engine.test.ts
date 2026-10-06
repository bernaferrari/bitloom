import { describe, expect, it } from "vitest";
import { JsEngine, demoAnd2, demoNotChain, netlistFromCircuit } from "./engine";
import { and2, resolveDrivers } from "./logic";

describe("logic", () => {
  it("and and resolve", () => {
    expect(and2("1", "1")).toBe("1");
    expect(resolveDrivers(["1", "0"])).toBe("X");
  });
});

describe("JsEngine", () => {
  it("inverts through NOT chain", () => {
    const eng = new JsEngine(demoNotChain());
    eng.settle();
    expect(eng.get("y")).toBe("1");
    eng.setInput("in_a", "1");
    eng.settle();
    expect(eng.get("y")).toBe("0");
  });

  it("ands two inputs", () => {
    const eng = new JsEngine(demoAnd2());
    eng.settle();
    expect(eng.get("y")).toBe("1");
  });

  it("builds netlist from circuit snapshot", () => {
    const nl = netlistFromCircuit(
      [
        { id: "c1", typeId: "C-INPUT", x: 80, y: 120 },
        { id: "c2", typeId: "C-NOT", x: 180, y: 116 },
        { id: "c3", typeId: "C-OUTPUT", x: 280, y: 120 },
      ],
      [
        { id: "w1", points: [108, 134, 180, 134] },
        { id: "w2", points: [220, 130, 280, 130] },
      ],
    );
    const eng = new JsEngine(nl);
    eng.settle();
    // input default 0 -> not -> 1 at output net
    const outGate = nl.gates.find((g) => g.kind === "OUTPUT");
    expect(outGate).toBeTruthy();
    expect(eng.get(outGate!.output)).toBe("1");
  });

  it("XNOR equality gate: Y=1 iff A==B", () => {
    const nl = netlistFromCircuit(
      [
        { id: "a", typeId: "C-INPUT", x: 80, y: 100 },
        { id: "b", typeId: "C-INPUT", x: 80, y: 160 },
        { id: "g", typeId: "C-XNOR", x: 200, y: 120 },
        { id: "y", typeId: "C-OUTPUT", x: 320, y: 130 },
      ],
      [
        { id: "w1", points: [108, 114, 200, 132] },
        { id: "w2", points: [108, 174, 200, 148] },
        { id: "w3", points: [248, 140, 320, 144] },
      ],
    );
    expect(nl.gates.some((g) => g.kind === "XNOR")).toBe(true);
    const eng = new JsEngine(nl);
    const out = nl.gates.find((g) => g.kind === "OUTPUT")!.output;
    eng.setInput("a", "0");
    eng.setInput("b", "0");
    eng.settle();
    expect(eng.get(out)).toBe("1");
    eng.setInput("a", "1");
    eng.setInput("b", "0");
    eng.settle();
    expect(eng.get(out)).toBe("0");
    eng.setInput("b", "1");
    eng.settle();
    expect(eng.get(out)).toBe("1");
  });

  it("explain reports XNOR equality provenance", () => {
    const nl = netlistFromCircuit(
      [
        { id: "a", typeId: "C-INPUT", x: 80, y: 100 },
        { id: "b", typeId: "C-INPUT", x: 80, y: 160 },
        { id: "g", typeId: "C-XNOR", x: 200, y: 120 },
        { id: "y", typeId: "C-OUTPUT", x: 320, y: 130 },
      ],
      [
        { id: "w1", points: [108, 114, 200, 132] },
        { id: "w2", points: [108, 174, 200, 148] },
        { id: "w3", points: [248, 140, 320, 144] },
      ],
    );
    const eng = new JsEngine(nl);
    eng.setInput("a", "1");
    eng.setInput("b", "1");
    eng.settle();
    const out = nl.gates.find((g) => g.kind === "OUTPUT")!.output;
    const ex = eng.explain(out);
    expect(ex.value).toBe("1");
    expect(ex.summary.toLowerCase()).toMatch(/xnor|equal/);
    expect(ex.drivers.length).toBeGreaterThan(0);
  });

  it("explain reports multi-driver contention on X", () => {
    const nl = {
      nodes: ["a", "b", "y"],
      gates: [
        {
          id: "inA",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a",
          drive: "1" as const,
        },
        {
          id: "inB",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "b",
          drive: "0" as const,
        },
        { id: "d1", kind: "BUF" as const, inputs: ["a"], output: "y" },
        { id: "d2", kind: "BUF" as const, inputs: ["b"], output: "y" },
      ],
    };
    const eng = new JsEngine(nl as never);
    eng.setInput("inA", "1");
    eng.setInput("inB", "0");
    eng.settle();
    const ex = eng.explain("y");
    expect(ex.value).toBe("X");
    expect(ex.summary).toMatch(/contention|fights/i);
    expect(ex.drivers.length).toBeGreaterThanOrEqual(2);
  });

  it("explains the actual NOT driver while retaining an aliased output as its consumer", () => {
    const engine = new JsEngine({
      nodes: ["a", "y"],
      gates: [
        { id: "source", kind: "INPUT", inputs: [], output: "a", drive: "1" },
        { id: "inverter", kind: "NOT", inputs: ["a"], output: "y" },
        { id: "observer", kind: "OUTPUT", inputs: ["y"], output: "y" },
      ],
    });
    engine.settle();
    const values = engine.valuesObject();
    const explanation = engine.explain("y");
    expect(explanation.value).toBe("0");
    expect(explanation.drivers).toEqual([
      {
        gateId: "inverter",
        kind: "NOT",
        contribution: "0",
        drive: "0",
        inputs: [{ node: "a", value: "1" }],
      },
    ]);
    expect(explanation.fanoutGateIds).toEqual(["observer"]);
    expect(explanation.summary).toBe("y is 0 from NOT(a=1).");
    expect(engine.valuesObject()).toEqual(values);
    engine.setInput("source", "0");
    engine.settle();
    const changed = engine.explain("y");
    expect(changed.value).toBe("1");
    expect(changed.drivers.map(({ gateId }) => gateId)).toEqual(["inverter"]);
    expect(changed.drivers[0]?.inputs).toEqual([{ node: "a", value: "0" }]);
    expect(changed.fanoutGateIds).toEqual(["observer"]);
  });

  it("never invents a driver for a floating net observed by an aliased output", () => {
    const engine = new JsEngine({
      nodes: ["floating"],
      gates: [{ id: "observer", kind: "OUTPUT", inputs: ["floating"], output: "floating" }],
    });
    engine.settle();
    const explanation = engine.explain("floating");
    expect(explanation.value).toBe("X");
    expect(explanation.drivers).toEqual([]);
    expect(explanation.fanoutGateIds).toEqual(["observer"]);
    expect(explanation.summary).toContain("no recorded drivers");
  });

  it("preserves a synthetic OUTPUT that drives a distinct node", () => {
    const engine = new JsEngine({
      nodes: ["a", "y"],
      gates: [
        { id: "source", kind: "INPUT", inputs: [], output: "a", drive: "1" },
        { id: "synthetic", kind: "OUTPUT", inputs: ["a"], output: "y" },
      ],
    });
    engine.settle();
    const explanation = engine.explain("y");
    expect(explanation.value).toBe("1");
    expect(explanation.drivers).toEqual([
      {
        gateId: "synthetic",
        kind: "OUTPUT",
        contribution: "1",
        drive: "1",
        inputs: [{ node: "a", value: "1" }],
      },
    ]);
    expect(engine.explain("a").fanoutGateIds).toEqual(["synthetic"]);
  });

  it("does not elaborate an unknown typeId as BUF", () => {
    const nl = netlistFromCircuit([{ id: "ghost", typeId: "C-NOT-A-REAL-PART", x: 0, y: 0 }], []);
    expect(nl.gates).toEqual([]);
    expect(nl.gates.some((gate) => gate.kind === "BUF")).toBe(false);
  });
});

describe("JsEngine splitter and bit extender", () => {
  it("splits trunk bits onto their own legs and taints only the X leg", () => {
    const eng = new JsEngine({
      nodes: ["b0", "b1", "b2", "b3", "leg0", "leg1", "leg2", "leg3"],
      gates: [
        { id: "in0", kind: "INPUT", inputs: [], output: "b0", drive: "X" },
        { id: "in1", kind: "INPUT", inputs: [], output: "b1", drive: "1" },
        { id: "in2", kind: "INPUT", inputs: [], output: "b2", drive: "0" },
        { id: "in3", kind: "INPUT", inputs: [], output: "b3", drive: "1" },
        {
          id: "split",
          kind: "SPLITTER",
          inputs: ["b0", "b1", "b2", "b3"],
          output: "leg0",
          outputs: ["leg0", "leg1", "leg2", "leg3"],
          width: 4,
          fanout: 4,
        },
      ],
    });
    eng.settle();
    expect(eng.get("leg0")).toBe("X");
    expect(eng.get("leg1")).toBe("1");
    expect(eng.get("leg2")).toBe("0");
    expect(eng.get("leg3")).toBe("1");
  });

  it("fails closed to X on every leg when a leg would be wider than one bit", () => {
    const eng = new JsEngine({
      nodes: ["b0", "b1", "b2", "b3", "leg0", "leg1"],
      gates: [
        { id: "in0", kind: "INPUT", inputs: [], output: "b0", drive: "1" },
        { id: "in1", kind: "INPUT", inputs: [], output: "b1", drive: "1" },
        { id: "in2", kind: "INPUT", inputs: [], output: "b2", drive: "1" },
        { id: "in3", kind: "INPUT", inputs: [], output: "b3", drive: "1" },
        {
          id: "split",
          kind: "SPLITTER",
          inputs: ["b0", "b1", "b2", "b3"],
          output: "leg0",
          outputs: ["leg0", "leg1"],
          width: 4,
          fanout: 2,
        },
      ],
    });
    eng.settle();
    expect(eng.get("leg0")).toBe("X");
    expect(eng.get("leg1")).toBe("X");
  });

  it("zero-extends and sign-extends, tainting only the bits each rule affects", () => {
    const build = (sign: boolean) =>
      new JsEngine({
        nodes: ["a0", "a1", "a2", "a3", "y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7"],
        gates: [
          { id: "in0", kind: "INPUT", inputs: [], output: "a0", drive: "0" },
          { id: "in1", kind: "INPUT", inputs: [], output: "a1", drive: "1" },
          { id: "in2", kind: "INPUT", inputs: [], output: "a2", drive: "0" },
          { id: "in3", kind: "INPUT", inputs: [], output: "a3", drive: "X" },
          {
            id: "ext",
            kind: "BITEXTENDER",
            inputs: ["a0", "a1", "a2", "a3"],
            output: "y0",
            outputs: ["y0", "y1", "y2", "y3", "y4", "y5", "y6", "y7"],
            inWidth: 4,
            outWidth: 8,
            sign,
          },
        ],
      });
    const zero = build(false);
    zero.settle();
    expect(zero.get("y3")).toBe("X");
    expect([0, 1, 2].map((i) => zero.get(`y${i}`)).join("")).toBe("010");
    expect([4, 5, 6, 7].map((i) => zero.get(`y${i}`)).join("")).toBe("0000");
    const sign = build(true);
    sign.settle();
    expect(sign.get("y3")).toBe("X");
    expect([4, 5, 6, 7].map((i) => sign.get(`y${i}`)).join("")).toBe("XXXX");
  });
});

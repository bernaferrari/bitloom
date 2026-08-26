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

  it("does not elaborate an unknown typeId as BUF", () => {
    const nl = netlistFromCircuit([{ id: "ghost", typeId: "C-NOT-A-REAL-PART", x: 0, y: 0 }], []);
    expect(nl.gates).toEqual([]);
    expect(nl.gates.some((gate) => gate.kind === "BUF")).toBe(false);
  });
});

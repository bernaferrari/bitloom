import { describe, expect, it } from "vitest";
import { and2, not1, or2, xor2, xnor2, type Logic } from "./logic";
import { JsEngine, type Gate, type Netlist } from "./engine";

const bits: Logic[] = ["0", "1", "X", "Z"];

function gateNet(kind: Gate["kind"], arity: number): Netlist {
  const inputs = Array.from({ length: arity }, (_, i) => `i${i}`);
  const gates: Gate[] = inputs.map((n, i) => ({
    id: `in_${i}`,
    kind: "INPUT",
    inputs: [],
    output: n,
    drive: "0",
  }));
  gates.push({ id: "g", kind, inputs, output: "y" });
  return { nodes: [...inputs, "y"], gates };
}

describe("gate truth vectors", () => {
  it("NOT matches table for 0/1/X/Z", () => {
    expect(not1("0")).toBe("1");
    expect(not1("1")).toBe("0");
    expect(not1("X")).toBe("X");
    expect(not1("Z")).toBe("X");
  });

  it("AND exhaustive known bits", () => {
    for (const a of ["0", "1"] as Logic[]) {
      for (const b of ["0", "1"] as Logic[]) {
        const eng = new JsEngine(gateNet("AND", 2));
        eng.setInput("in_0", a);
        eng.setInput("in_1", b);
        eng.settle();
        expect(eng.get("y")).toBe(and2(a, b));
      }
    }
  });

  it("OR/XOR known bits", () => {
    expect(or2("0", "0")).toBe("0");
    expect(or2("0", "1")).toBe("1");
    expect(xor2("1", "1")).toBe("0");
    expect(xnor2("1", "1")).toBe("1");
    expect(xnor2("0", "1")).toBe("0");
    expect(xor2("1", "0")).toBe("1");
  });

  it("X dominates AND when other is 1", () => {
    expect(and2("X", "1")).toBe("X");
    expect(and2("Z", "1")).toBe("X");
  });
});

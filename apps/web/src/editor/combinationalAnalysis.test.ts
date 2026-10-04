import { describe, expect, it } from "vitest";
import type { YComponent } from "@signal-foundry/collab";
import { JsEngine, type Netlist } from "@signal-foundry/simulator-js";
import { analyzeCombinationalNetlist, analysisCsv } from "./combinationalAnalysis";
import { booleanExpression } from "./combinationalExpressions";

const components = [
  { id: "a", typeId: "C-INPUT", label: "A" },
  { id: "b", typeId: "C-INPUT", label: "B" },
  { id: "y", typeId: "C-OUTPUT", label: "Y" },
] as YComponent[];
const and: Netlist = {
  gates: [
    { id: "a", kind: "INPUT", inputs: [], output: "a.y", drive: "1" },
    { id: "b", kind: "INPUT", inputs: [], output: "b.y", drive: "0" },
    { id: "gate", kind: "AND", inputs: ["a.y", "b.y"], output: "gate.y" },
    { id: "y", kind: "OUTPUT", inputs: ["gate.y"], output: "y.y" },
  ],
  nodes: ["a.y", "b.y", "gate.y", "y.y"],
};

describe("combinational analysis", () => {
  it("tests every input combination and derives an expression without changing the live simulator", () => {
    const live = new JsEngine(and);
    live.settle();
    const original = structuredClone(and);
    const result = analyzeCombinationalNetlist(and, components);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rows.map((row) => row.outputs)).toEqual([["0"], ["0"], ["0"], ["1"]]);
    expect(result.expressions).toEqual(["A ∧ B"]);
    expect(result.hasUnknowns).toBe(false);
    expect(live.get("a.y")).toBe("1");
    expect(live.get("y.y")).toBe("0");
    expect(and).toEqual(original);
    expect(analysisCsv(result)).toBe('"A","B","Y"\r\n0,0,0\r\n0,1,0\r\n1,0,0\r\n1,1,1');
  });

  it("marks floating outputs instead of inventing Boolean expressions", () => {
    const broken = structuredClone(and);
    broken.gates[3]!.inputs = ["unconnected"];
    const result = analyzeCombinationalNetlist(broken, components);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.hasUnknowns).toBe(true);
    expect(result.expressions).toEqual([null]);
    expect(result.rows.every((row) => row.outputs[0] === "X")).toBe(true);
  });

  it("rejects stateful, oversized, packed, and feedback circuits before simulation", () => {
    expect(analyzeCombinationalNetlist(null)).toEqual({ ok: false, reason: "empty" });
    expect(analyzeCombinationalNetlist(null, components)).toEqual({
      ok: false,
      reason: "unsupported",
    });
    expect(
      analyzeCombinationalNetlist(and, [{ ...components[0]!, typeId: "C-BUS8-INPUT" }]),
    ).toEqual({ ok: false, reason: "unsupported" });
    const sequential = structuredClone(and);
    sequential.gates[2]!.kind = "REGISTER";
    expect(analyzeCombinationalNetlist(sequential, components)).toEqual({
      ok: false,
      reason: "sequential",
    });
    const feedback = structuredClone(and);
    feedback.gates[2]!.inputs = ["gate.y"];
    expect(analyzeCombinationalNetlist(feedback, components)).toEqual({
      ok: false,
      reason: "feedback",
    });
    const huge = { ...and, gates: Array(513).fill(and.gates[0]!) };
    expect(analyzeCombinationalNetlist(huge, components)).toEqual({ ok: false, reason: "large" });
  });

  it("quotes CSV labels and distinguishes duplicate input names", () => {
    const result = analyzeCombinationalNetlist(
      and,
      components.map((part) => ({ ...part, label: part.id === "y" ? 'Y,"sum"' : "A" })),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.inputs).toEqual(["A", "A (2)"]);
    expect(analysisCsv(result).split("\r\n")[0]).toBe('"A","A (2)","Y,""sum"""');
  });

  it("removes redundant terms and handles constant functions", () => {
    expect(booleanExpression(["A", "B", "C"], [4, 5, 6, 7])).toBe("A");
    expect(booleanExpression(["A", "B"], [1, 3])).toBe("B");
    expect(booleanExpression(["A"], [0])).toBe("¬A");
    expect(booleanExpression(["A", "B"], [1, 2])).toBe("(¬A ∧ B) ∨ (A ∧ ¬B)");
    expect(booleanExpression(["A"], [])).toBe("0");
    expect(booleanExpression(["A"], [0, 1])).toBe("1");
  });

  it("preserves all 256 Boolean functions of three inputs when simplifying", () => {
    const names = ["A", "B", "C"];
    for (let functionBits = 0; functionBits < 256; functionBits += 1) {
      const ones = Array.from({ length: 8 }, (_, row) => row).filter(
        (row) => (functionBits >> row) & 1,
      );
      const expression = booleanExpression(names, ones);
      for (let row = 0; row < 8; row += 1) {
        const bits = row.toString(2).padStart(3, "0");
        const value =
          expression === "1" ||
          (expression !== "0" &&
            expression.split(" ∨ ").some((term) =>
              term
                .replace(/[()]/g, "")
                .split(" ∧ ")
                .every((literal) => {
                  const negated = literal.startsWith("¬");
                  const index = names.indexOf(negated ? literal.slice(1) : literal);
                  return bits[index] === (negated ? "0" : "1");
                }),
            ));
        expect(value, `${functionBits}, ${row}: ${expression}`).toBe(ones.includes(row));
      }
    }
    expect(booleanExpression(["A ∨ B"], [1])).toBe('"A ∨ B"');
  });
});

import { describe, expect, it } from "vitest";
import type { Netlist } from "@signal-foundry/simulator-js";
import { exportStandardLogisimCircuit } from "./studioStandardLogisimExport";

const parts = [
  { id: "a", typeId: "C-INPUT", label: "A" },
  { id: "n", typeId: "C-NOT" },
  { id: "y", typeId: "C-OUTPUT", label: "Y" },
];
const netlist: Netlist = {
  nodes: ["a", "n", "y"],
  gates: [
    { id: "a", kind: "INPUT", inputs: [], output: "a", drive: "0" },
    { id: "n", kind: "NOT", inputs: ["a"], output: "n" },
    { id: "y", kind: "OUTPUT", inputs: ["n"], output: "y" },
  ],
};
describe("standard Logisim export", () => {
  it("emits standard libraries, distinct routing rows, and no native extension", () => {
    const result = exportStandardLogisimCircuit("Main & test", parts, netlist);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.xml).toContain('<lib desc="#Gates" name="1"/>');
    expect(result.xml).toContain('name="Main &amp; test"');
    expect(result.xml).not.toContain("signal-foundry-");
    expect(result.xml).toContain('to="(220,220)"');
    expect(result.xml).toContain('to="(420,250)"');
  });
  it("rejects unsupported visible components even if elaboration omits them", () => {
    expect(
      exportStandardLogisimCircuit("main", [...parts, { id: "packed", typeId: "C-AND4" }], netlist)
        .ok,
    ).toBe(false);
  });
  it("rejects missing, duplicate, or incompatible elaborated gates", () => {
    expect(
      exportStandardLogisimCircuit("main", parts, { ...netlist, gates: netlist.gates.slice(1) }).ok,
    ).toBe(false);
    expect(
      exportStandardLogisimCircuit("main", parts, {
        ...netlist,
        gates: [netlist.gates[0]!, netlist.gates[0]!, netlist.gates[2]!],
      }).ok,
    ).toBe(false);
    expect(
      exportStandardLogisimCircuit("main", parts, {
        ...netlist,
        gates: netlist.gates.map((gate) => (gate.kind === "NOT" ? { ...gate, inputs: [] } : gate)),
      }).ok,
    ).toBe(false);
  });
  it("normalizes duplicate and nonidentifier pin labels deterministically", () => {
    const result = exportStandardLogisimCircuit(
      "main",
      parts.map((part) => ({ ...part, label: "1 & x" })),
      netlist,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.xml).toContain('val="_1___x"');
    expect(result.xml).toContain('val="_1___x_2"');
  });
});

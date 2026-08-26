import { describe, expect, it } from "vitest";
import { exampleEqualityProgram, netlistToVhdl } from "@signal-foundry/hdl";
import { xnor2, type Netlist } from "@signal-foundry/simulator-js";

const EQ: Netlist = {
  nodes: ["a", "b", "y"],
  gates: [
    { id: "a", kind: "INPUT", inputs: [], output: "a" },
    { id: "b", kind: "INPUT", inputs: [], output: "b" },
    { id: "eq", kind: "XNOR", inputs: ["a", "b"], output: "y" },
    { id: "out", kind: "OUTPUT", inputs: ["y"], output: "y" },
  ],
};

describe("Starlark/HDL XNOR equality path", () => {
  it("maps XNOR through generator, package export, and HDL writers", () => {
    const prog = exampleEqualityProgram();
    expect(prog.name).toBe("example_equality");
    expect(prog.source).toMatch(/XNOR/);
    expect(xnor2("0", "0")).toBe("1");
    expect(xnor2("0", "1")).toBe("0");
    expect(netlistToVhdl("eq", EQ)).toMatch(/not \(net_a xor net_b\)/);
  });
});

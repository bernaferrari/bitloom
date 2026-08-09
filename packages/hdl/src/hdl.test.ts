import { describe, expect, it } from "vitest";
import {
  exampleHalfAdderProgram,
  exampleEqualityProgram,
  exampleInverterProgram,
  evaluateStarlarkSource,
  runGeneratorProgram,
} from "./starlark";
import { netlistToVhdl } from "./vhdl";
import { netlistToBlif } from "./exportFormats";
import { demoNotChain } from "@signal-foundry/simulator-js";

describe("starlark-rust generator", () => {
  it("evaluates inverter source via WASM", async () => {
    const ops = await runGeneratorProgram(exampleInverterProgram());
    expect(ops.some((o) => o.op === "place" && o.typeId === "C-NOT")).toBe(true);
    expect(ops.some((o) => o.op === "connect")).toBe(true);
  }, 20_000);

  it("builds half adder circuit snapshot", async () => {
    const result = await evaluateStarlarkSource(exampleHalfAdderProgram().source!, "ha.star");
    expect(result.circuit.components.length).toBeGreaterThanOrEqual(6);
    expect(result.circuit.wires.length).toBeGreaterThanOrEqual(4);
  }, 20_000);

  it("rejects unknown types", async () => {
    await expect(evaluateStarlarkSource('place("C-NOPE", 0, 0)', "bad.star")).rejects.toThrow(
      /unknown component|C-NOPE/i,
    );
  }, 20_000);

  it("supports top-level loops", async () => {
    const src = `
for i in range(3):
    place("C-INPUT", 0, i * 40, name = "I%d" % i)
`;
    const ops = await runGeneratorProgram({ name: "loop", source: src });
    expect(ops.filter((o) => o.op === "place")).toHaveLength(3);
  }, 20_000);
});

describe("vhdl export", () => {
  it("emits entity with not assign", () => {
    const vhdl = netlistToVhdl("demo_not", demoNotChain());
    expect(vhdl).toContain("entity demo_not");
    expect(vhdl).toMatch(/not /i);
    expect(vhdl).toContain("std_logic");
  });
});

describe("XNOR equality HDL", () => {
  const nl = {
    nodes: ["a", "b", "y"],
    gates: [
      { id: "a", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const },
      { id: "b", kind: "INPUT" as const, inputs: [], output: "b", drive: "0" as const },
      { id: "g", kind: "XNOR" as const, inputs: ["a", "b"], output: "y" },
      { id: "y", kind: "OUTPUT" as const, inputs: ["y"], output: "y_out" },
    ],
  };

  it("emits not(xor) for XNOR nets", () => {
    const vhdl = netlistToVhdl("eq_xnor", nl as never);
    expect(vhdl.toLowerCase()).toMatch(/not|xnor|xor/);
    expect(vhdl).toMatch(/y/i);
  });

  it("emits BLIF equality cover for 2-input XNOR", () => {
    const blif = netlistToBlif("eq_xnor", nl as never);
    expect(blif).toContain(".names a b y");
    expect(blif).toContain("00 1");
    expect(blif).toContain("11 1");
  });
});

  it("emits both equality product terms in BLIF", () => {
    const nl = {
      nodes: ["a", "b", "y"],
      gates: [
        { id: "a", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const },
        { id: "b", kind: "INPUT" as const, inputs: [], output: "b", drive: "0" as const },
        { id: "g", kind: "XNOR" as const, inputs: ["a", "b"], output: "y" },
        { id: "y", kind: "OUTPUT" as const, inputs: ["y"], output: "y_out" },
      ],
    };

    const blif = netlistToBlif("eq_xnor", nl as never);
    expect(blif).toContain(".names a b y");
    expect(blif).toContain("00 1");
    expect(blif).toContain("11 1");
  });
});

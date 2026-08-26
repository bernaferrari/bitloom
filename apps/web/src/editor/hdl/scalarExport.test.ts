import type { Netlist } from "@signal-foundry/simulator-js";
import { describe, expect, it } from "vitest";
import { prepareScalarStudioHdlExport } from "./scalarExport";

describe("prepareScalarStudioHdlExport", () => {
  it("returns code for a supported scalar design", () => {
    const netlist: Netlist = {
      nodes: ["a", "y"],
      gates: [
        { id: "input", kind: "INPUT", inputs: [], output: "a" },
        { id: "output", kind: "OUTPUT", inputs: ["a"], output: "y" },
      ],
    };

    const result = prepareScalarStudioHdlExport(
      "vhdl",
      "wire",
      netlist,
      new Set(["input", "output"]),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("expected export code");
    expect(result.code).toContain("entity wire is");
  });

  it("reports every unsupported kind and only selects visible source components", () => {
    const netlist: Netlist = {
      nodes: ["a", "n", "y"],
      gates: [
        { id: "visible-nand", kind: "NAND", inputs: ["a", "a"], output: "n" },
        { id: "nested/code", kind: "CODE", inputs: ["n"], output: "y" },
        { id: "visible-nand-2", kind: "NAND", inputs: ["a", "a"], output: "a" },
      ],
    };

    expect(
      prepareScalarStudioHdlExport("verilog", "blocked", netlist, new Set(["visible-nand"])),
    ).toEqual({
      ok: false,
      diagnosticCount: 1,
      gateKinds: ["CODE"],
      visibleComponentIds: [],
    });
  });
});

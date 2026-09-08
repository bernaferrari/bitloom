import { describe, expect, it } from "vitest";
import { packedDesignToSystemVerilog } from "./packedHdl";
import {
  createHdlExportManifest,
  generateSystemVerilogTestbench,
  generateVhdlTestbench,
  parseVcd,
} from "./workflow";

const design = {
  name: "equality",
  netlist: {
    version: "flat-packed-netlist-v2" as const,
    nodes: [
      { id: "a", width: 1 },
      { id: "y", width: 1 },
    ],
    gates: [],
    sourceMap: { gates: {}, nodes: {} },
  },
  ports: [
    { id: "a", node: "a", direction: "input" as const, width: 1 },
    { id: "y", node: "y", direction: "output" as const, width: 1 },
  ],
};

describe("HDL reproducible workflow", () => {
  it("generates deterministic testbenches with monotonic vectors", () => {
    const vectors = [
      { timePs: 0, inputs: { a: "0" }, expected: { y: "1" } },
      { timePs: 10, inputs: { a: "1" } },
    ];
    const systemVerilog = generateSystemVerilogTestbench(design, vectors);
    const vhdl = generateVhdlTestbench(design, vectors);
    expect(systemVerilog).toContain("$fatal");
    expect(systemVerilog).toContain("#9;");
    expect(vhdl).toContain('assert port_y = "1"');
    expect(vhdl).toContain("wait for 9 ps");
    expect(() => generateSystemVerilogTestbench(design, [{ inputs: { a: "2" } }])).toThrow(
      /binary/,
    );
  });

  it("rejects overlapping stimulus and supports explicit settling time", () => {
    for (const generate of [generateSystemVerilogTestbench, generateVhdlTestbench]) {
      expect(() =>
        generate(design, [
          { timePs: 0, settlePs: 20, inputs: { a: "0" } },
          { timePs: 10, inputs: { a: "1" } },
        ]),
      ).toThrow(/preceding check/);
      expect(() => generate(design, [{ settlePs: 0, inputs: { a: "0" } }])).toThrow(/positive/);
    }
    expect(generateVhdlTestbench(design, [{ settlePs: 20, inputs: { a: "0" } }])).toContain(
      "wait for 20 ps;",
    );
  });

  it("creates an explicit semantic manifest", () => {
    expect(
      createHdlExportManifest(
        design,
        "systemverilog",
        { sourceCommit: "abc", tools: { yosys: "0.40", iverilog: "11" } },
        2,
      ),
    ).toEqual({
      format: "systemverilog",
      design: "equality",
      contract: "flat-packed-netlist-v2",
      semanticDomain: "binary-equivalence",
      sourceCommit: "abc",
      unsupportedFeatures: ["conservative-X-control", "high-impedance-Z-control"],
      tools: { iverilog: "11", yosys: "0.40" },
      vectorCount: 2,
    });
  });

  it("imports VCD samples with explicit timescale and width checks", () => {
    const imported = parseVcd(
      `$timescale 10ns $end\n$var wire 1 ! a $end\n$var wire 2 \" bus $end\n#0\n0!\nb00 \"\n#2\n1!\nb10 \"\n`,
    );
    expect(imported.timescalePs).toBe(10_000);
    expect(imported.signals).toHaveLength(2);
    expect(imported.samples).toEqual([
      { timePs: 0, values: { a: "0", bus: "00" } },
      { timePs: 20_000, values: { a: "1", bus: "10" } },
    ]);
    expect(() => parseVcd(`$timescale 1ps $end\n$var wire 2 ! bus $end\n#0\nb1 !`)).toThrow(
      /width/,
    );
  });

  it("keeps generated HDL tied to the same design identifier", () => {
    expect(packedDesignToSystemVerilog(design)).toContain("module equality");
  });
});

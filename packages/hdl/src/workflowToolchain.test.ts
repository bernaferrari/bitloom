import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { packedDesignToSystemVerilog, packedDesignToVhdl, type PackedHdlDesign } from "./packedHdl";
import { generateSystemVerilogTestbench, generateVhdlTestbench } from "./workflow";
import { skipOptionalHdlTool } from "./hdlToolchain";

const design: PackedHdlDesign = {
  name: "inverter",
  netlist: {
    version: "flat-packed-netlist-v2",
    sourceMap: { gates: {}, nodes: {} },
    nodes: [
      { id: "a", width: 1 },
      { id: "y", width: 1 },
    ],
    gates: [{ id: "inv", kind: "unary", op: "not", input: "a", output: "y" }],
  },
  ports: [
    { id: "a", node: "a", width: 1, direction: "input" },
    { id: "y", node: "y", width: 1, direction: "output" },
  ],
};

describe("generated testbench execution", () => {
  for (const language of ["systemverilog", "vhdl"] as const) {
    const tool = language === "vhdl" ? "ghdl" : "iverilog";
    it.skipIf(skipOptionalHdlTool(tool))(
      `${language} accepts correct truth and rejects wrong truth`,
      () => {
        const temp = mkdtempSync(join(tmpdir(), "foundry-workflow-"));
        const run = (wrong: boolean) => {
          const vectors = [
            { inputs: { a: "0" }, expected: { y: wrong ? "0" : "1" } },
            { timePs: 10, inputs: { a: "1" }, expected: { y: "0" } },
          ];
          const opts = { cwd: temp, stdio: "pipe" as const, timeout: 10_000 };
          if (language === "systemverilog") {
            writeFileSync(join(temp, "design.sv"), packedDesignToSystemVerilog(design));
            writeFileSync(join(temp, "tb.sv"), generateSystemVerilogTestbench(design, vectors));
            execFileSync(
              tool,
              ["-g2012", "-s", "inverter_tb", "-o", "simulation", "design.sv", "tb.sv"],
              opts,
            );
            execFileSync("vvp", ["simulation"], opts);
          } else {
            writeFileSync(join(temp, "design.vhd"), packedDesignToVhdl(design));
            writeFileSync(join(temp, "tb.vhd"), generateVhdlTestbench(design, vectors));
            execFileSync(tool, ["-a", "--std=08", "design.vhd", "tb.vhd"], opts);
            execFileSync(tool, ["-e", "--std=08", "inverter_tb"], opts);
            execFileSync(tool, ["-r", "--std=08", "inverter_tb", "--assert-level=error"], opts);
          }
        };
        try {
          expect(() => run(false)).not.toThrow();
          expect(() => run(true)).toThrow();
        } finally {
          rmSync(temp, { recursive: true, force: true });
        }
      },
    );
  }
});

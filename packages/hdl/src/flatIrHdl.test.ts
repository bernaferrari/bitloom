import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import {
  JsEngine,
  parseFlatNetlistV1,
  type FlatNetlistV1,
  type Logic,
} from "@signal-foundry/simulator-js";
import { netlistToBlif, netlistToVerilog } from "./exportFormats";
import { netlistToVhdl } from "./vhdl";
import { HDL_TOOLS_REQUIRED, hasHdlTool, skipOptionalHdlTool } from "./hdlToolchain";

type EqualityFixture = FlatNetlistV1 & {
  truthTable: { a: Logic; b: Logic; y: Logic }[];
};

const fixturePath = fileURLToPath(
  new URL("../../../test-vectors/hdl/equality-flat-netlist-v1.json", import.meta.url),
);
const rawFixture = JSON.parse(readFileSync(fixturePath, "utf8")) as EqualityFixture;
const fixture = Object.assign(parseFlatNetlistV1(rawFixture), {
  truthTable: rawFixture.truthTable,
});
const verilog = netlistToVerilog(fixture.name, fixture.netlist);
const vhdl = netlistToVhdl(fixture.name, fixture.netlist);
const blif = netlistToBlif(fixture.name, fixture.netlist);
const temp = mkdtempSync(join(tmpdir(), "signal-foundry-hdl-"));

afterAll(() => rmSync(temp, { recursive: true, force: true }));

describe("typed flat IR HDL fixture", () => {
  it("has the required external HDL toolchain in CI", () => {
    if (!HDL_TOOLS_REQUIRED) {
      expect(HDL_TOOLS_REQUIRED).toBe(false);
      return;
    }
    for (const tool of ["iverilog", "ghdl", "yosys"]) {
      expect(hasHdlTool(tool), `${tool} must be installed in CI/release`).toBe(true);
    }
  });

  it("is exhaustively equivalent to its scalar truth table", () => {
    for (const row of fixture.truthTable) {
      const engine = new JsEngine(fixture.netlist);
      engine.setInput("a", row.a);
      engine.setInput("b", row.b);
      expect(engine.settle().values.equal_net, `${row.a}${row.b}`).toBe(row.y);
    }
  });

  it("names internal nets separately from HDL ports", () => {
    expect(verilog).toContain("output wire y");
    expect(verilog).toContain("wire net_equal_net;");
    expect(verilog).toContain("assign y = net_equal_net;");
    expect(vhdl).toContain("y : out std_logic");
    expect(vhdl).toContain("signal net_equal_net : std_logic;");
    expect(blif).toContain("00 1");
    expect(blif).toContain("11 1");
  });

  it.skipIf(skipOptionalHdlTool("iverilog"))("passes iverilog syntax", () => {
    const source = join(temp, "equality.v");
    writeFileSync(source, verilog);
    execFileSync("iverilog", ["-g2012", "-s", fixture.name, "-o", join(temp, "equality"), source]);
  });

  it.skipIf(skipOptionalHdlTool("ghdl"))("passes GHDL analysis", () => {
    const source = join(temp, "equality.vhd");
    writeFileSync(source, vhdl);
    execFileSync("ghdl", ["-a", "--std=08", source], { cwd: temp });
  });

  it.skipIf(skipOptionalHdlTool("yosys"))("passes Yosys syntax and equivalence", () => {
    const source = join(temp, "equality-equiv.v");
    writeFileSync(
      source,
      `${verilog}\nmodule reference(input wire a, input wire b, output wire y); assign y = ~(a ^ b); endmodule\n`,
    );
    execFileSync("yosys", [
      "-q",
      "-p",
      `read_verilog ${source}; equiv_make equality reference equiv; hierarchy -top equiv; equiv_simple; equiv_status -assert`,
    ]);
  });
});

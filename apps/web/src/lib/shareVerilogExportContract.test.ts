import { describe, expect, it } from "vitest";
import { netlistToVerilog, netlistToVhdl } from "@signal-foundry/hdl";
import type { Netlist } from "@signal-foundry/simulator-js";
import { t } from "./i18n";

const INVERTER: Netlist = {
  nodes: ["a", "not_a"],
  gates: [
    { id: "a", kind: "INPUT", inputs: [], output: "a" },
    { id: "invert", kind: "NOT", inputs: ["a"], output: "not_a" },
    { id: "y", kind: "OUTPUT", inputs: ["not_a"], output: "not_a" },
  ],
};

describe("Share Verilog export stranger surface", () => {
  it("exports the active structural netlist to Verilog and VHDL", () => {
    const verilog = netlistToVerilog("inverter", INVERTER);
    const vhdl = netlistToVhdl("inverter", INVERTER);

    expect(verilog).toContain("module inverter");
    expect(verilog).toContain("assign net_not_a = ~net_a;");
    expect(verilog).toContain("assign y = net_not_a;");
    expect(vhdl).toContain("entity inverter is");
    expect(vhdl).toContain("not net_a");
  });

  it("describes structural export honestly in both locales", () => {
    expect(t("share.verilog", "en")).toMatch(/Verilog|structural|Living Device/i);
    expect(t("share.verilog", "en")).toMatch(/not a full sim|structural/i);
    expect(t("share.verilog", "pt-BR")).toMatch(/Verilog|Dispositivo Vivo/i);
    expect(t("share.vhdl", "en")).toMatch(/VHDL|structural|Living Device/i);
    expect(t("status.verilogCopied", "en")).toMatch(/Living Device|structural/i);
  });
});

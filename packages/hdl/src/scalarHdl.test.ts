import { describe, expect, it } from "vitest";
import {
  demoNotChain,
  type Gate,
  type GateKind,
  type Netlist,
} from "@signal-foundry/simulator-js";
import { exportNetlistToVerilog, netlistToVerilog } from "./exportFormats";
import {
  SCALAR_HDL_GATE_CAPABILITIES,
  ScalarHdlExportError,
  getScalarHdlCapability,
} from "./scalarHdl";
import { exportScalarNetlistToHdl } from "./scalarHdlExport";
import { exportNetlistToVhdl, netlistToVhdl } from "./vhdl";

const ALL_GATE_KINDS = Object.keys(SCALAR_HDL_GATE_CAPABILITIES) as GateKind[];

function isolatedGateNetlist(kind: GateKind): Netlist {
  const gate: Gate = {
    id: `top/${kind.toLowerCase()}`,
    kind,
    inputs: kind === "INPUT" || kind === "CLOCK" ? [] : ["a", "b", "clock"],
    output: "y",
  };
  return { nodes: ["a", "b", "clock", "y"], gates: [gate] };
}

describe("scalar HDL capability truth", () => {
  it("exhaustively classifies every scalar GateKind for both languages", () => {
    expect(ALL_GATE_KINDS).toHaveLength(36);
    expect(getScalarHdlCapability("verilog").supportedGateKinds).toEqual([
      "AND",
      "OR",
      "NOT",
      "XOR",
      "XNOR",
      "INPUT",
      "OUTPUT",
      "BUF",
      "LED",
      "CLOCK",
      "REGISTER",
    ]);
    expect(getScalarHdlCapability("vhdl").supportedGateKinds).toEqual([
      "AND",
      "OR",
      "NOT",
      "XOR",
      "XNOR",
      "INPUT",
      "OUTPUT",
      "BUF",
    ]);

    for (const language of ["verilog", "vhdl"] as const) {
      for (const gateKind of ALL_GATE_KINDS) {
        const result = exportScalarNetlistToHdl(
          language,
          `only_${gateKind.toLowerCase()}`,
          isolatedGateNetlist(gateKind),
        );
        const supported = SCALAR_HDL_GATE_CAPABILITIES[gateKind][language];
        expect(result.ok, `${language}:${gateKind}`).toBe(supported);
        if (result.ok) {
          expect(result.code.length, `${language}:${gateKind}`).toBeGreaterThan(0);
          expect(result.diagnostics).toEqual([]);
        } else {
          expect(result.code).toBeNull();
          expect(result.diagnostics).toEqual([
            expect.objectContaining({
              code: "SCALAR_HDL_UNSUPPORTED_GATE_KIND",
              language,
              gateKind,
              source: {
                kind: "scalar-netlist-gate",
                gateId: `top/${gateKind.toLowerCase()}`,
                gateIndex: 0,
                outputNode: "y",
              },
            }),
          ]);
        }
      }
    }
  });

  it("returns every source-linked unsupported diagnostic and never partial code", () => {
    const netlist: Netlist = {
      nodes: ["a", "n", "y"],
      gates: [
        { id: "top/input", kind: "INPUT", inputs: [], output: "a", drive: "0" },
        { id: "top/nand", kind: "NAND", inputs: ["a", "a"], output: "n" },
        { id: "top/code", kind: "CODE", inputs: ["n"], output: "y", code: "y = n" },
      ],
    };

    const result = exportNetlistToVerilog("unsupported_design", netlist);
    expect(result).toMatchObject({ ok: false, language: "verilog", code: null });
    if (result.ok) throw new Error("expected export to fail");
    expect(result.diagnostics.map(({ code, gateKind, source }) => ({ code, gateKind, source })))
      .toEqual([
        {
          code: "SCALAR_HDL_UNSUPPORTED_GATE_KIND",
          gateKind: "NAND",
          source: {
            kind: "scalar-netlist-gate",
            gateId: "top/nand",
            gateIndex: 1,
            outputNode: "n",
          },
        },
        {
          code: "SCALAR_HDL_UNSUPPORTED_GATE_KIND",
          gateKind: "CODE",
          source: {
            kind: "scalar-netlist-gate",
            gateId: "top/code",
            gateIndex: 2,
            outputNode: "y",
          },
        },
      ]);

    expect(() => netlistToVerilog("unsupported_design", netlist)).toThrow(ScalarHdlExportError);
  });

  it("rejects malformed supported gates before either emitter runs", () => {
    const malformed: Netlist = {
      nodes: ["y"],
      gates: [{ id: "top/not", kind: "NOT", inputs: [], output: "y" }],
    };

    for (const result of [
      exportNetlistToVerilog("malformed", malformed),
      exportNetlistToVhdl("malformed", malformed),
    ]) {
      expect(result).toMatchObject({ ok: false, code: null });
      if (result.ok) throw new Error("expected export to fail");
      expect(result.diagnostics).toEqual([
        expect.objectContaining({
          code: "SCALAR_HDL_INVALID_GATE_INPUTS",
          gateKind: "NOT",
          source: expect.objectContaining({ gateId: "top/not", gateIndex: 0 }),
        }),
      ]);
    }
  });

  it("keeps the established supported scalar output byte-for-byte through typed and legacy APIs", () => {
    const netlist = demoNotChain();
    const verilogResult = exportNetlistToVerilog("demo_not", netlist);
    const vhdlResult = exportNetlistToVhdl("demo_not", netlist);
    expect(verilogResult.ok).toBe(true);
    expect(vhdlResult.ok).toBe(true);
    if (!verilogResult.ok || !vhdlResult.ok) throw new Error("expected supported exports");

    expect(verilogResult.code).toBe(netlistToVerilog("demo_not", netlist));
    expect(vhdlResult.code).toBe(netlistToVhdl("demo_not", netlist));
    expect(verilogResult.code).toBe([
      "// Generated by Circuit Studio (structural Verilog)",
      "module demo_not (",
      "  input  wire in_a,",
      "  output wire out_y",
      ");",
      "  wire net_a;",
      "  wire net_n1;",
      "  wire net_y;",
      "  assign net_a = in_a;",
      "  assign net_n1 = ~net_a;",
      "  assign out_y = net_n1;",
      "endmodule",
      "",
    ].join("\n"));
    expect(vhdlResult.code).toBe([
      "-- Generated by Circuit Studio (structural)",
      "library ieee;",
      "use ieee.std_logic_1164.all;",
      "",
      "entity demo_not is",
      "  port (",
      "    in_a : in  std_logic;",
      "    out_y : out std_logic",
      "  );",
      "end entity demo_not;",
      "",
      "architecture structural of demo_not is",
      "  signal net_a : std_logic;",
      "  signal net_n1 : std_logic;",
      "  signal net_y : std_logic;",
      "begin",
      "  net_a <= in_a;",
      "  net_n1 <= not net_a;",
      "  out_y <= net_n1;",
      "end architecture structural;",
      "",
    ].join("\n"));
  });
});

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { PackedEngineV2, type FlatPackedNetlistV2 } from "@signal-foundry/simulator-js";
import { packedDesignToSystemVerilog, packedDesignToVhdl, type PackedHdlDesign } from "./packedHdl";
import { skipOptionalHdlTool } from "./hdlToolchain";

const emptySourceMap = { gates: {}, nodes: {} } as const;
const adderNetlist: FlatPackedNetlistV2 = {
  version: "flat-packed-netlist-v2",
  nodes: [
    { id: "main.a", width: 4 },
    { id: "main.b", width: 4 },
    { id: "main.y", width: 4 },
  ],
  gates: [
    {
      id: "main/input-a",
      kind: "input",
      output: "main.a",
      value: { width: 4, bits: ["0", "0", "0", "0"] },
    },
    {
      id: "main/input-b",
      kind: "input",
      output: "main.b",
      value: { width: 4, bits: ["0", "0", "0", "0"] },
    },
    {
      id: "main/add",
      kind: "binary",
      op: "add",
      left: "main.a",
      right: "main.b",
      output: "main.y",
    },
  ],
  sourceMap: emptySourceMap,
};
const adder: PackedHdlDesign = {
  name: "packed_adder",
  netlist: adderNetlist,
  ports: [
    { id: "a", node: "main.a", direction: "input", width: 4 },
    { id: "b", node: "main.b", direction: "input", width: 4 },
    { id: "y", node: "main.y", direction: "output", width: 4 },
  ],
};
const temp = mkdtempSync(join(tmpdir(), "signal-foundry-packed-hdl-"));

afterAll(() => rmSync(temp, { recursive: true, force: true }));

describe("packed HDL export", () => {
  it("emits exact-width ports and arithmetic in both languages", () => {
    const systemVerilog = packedDesignToSystemVerilog(adder);
    const vhdl = packedDesignToVhdl(adder);
    expect(systemVerilog).toContain("input wire [3:0] port_a");
    expect(systemVerilog).toContain("assign net_main_y = net_main_a + net_main_b;");
    expect(vhdl).toContain("port_a : in  std_logic_vector(3 downto 0)");
    expect(vhdl).toContain("std_logic_vector(unsigned(net_main_a) + unsigned(net_main_b))");
  });

  it("rejects missing and mismatched port nodes before generation", () => {
    expect(() =>
      packedDesignToSystemVerilog({
        ...adder,
        ports: [{ id: "bad", node: "missing", direction: "input", width: 4 }],
      }),
    ).toThrow(/missing node/);
    expect(() =>
      packedDesignToVhdl({
        ...adder,
        ports: [{ id: "bad", node: "main.a", direction: "input", width: 8 }],
      }),
    ).toThrow(/does not match/);
  });

  it("covers structural, resolved, sequential, counter, and memory constructs", () => {
    const netlist: FlatPackedNetlistV2 = {
      version: "flat-packed-netlist-v2",
      nodes: [
        { id: "data", width: 8 },
        { id: "other", width: 8 },
        { id: "select", width: 1 },
        { id: "mux", width: 8 },
        { id: "hi", width: 4 },
        { id: "lo", width: 4 },
        { id: "joined", width: 8 },
        { id: "resolved", width: 8 },
        { id: "clock", width: 1 },
        { id: "reset", width: 1 },
        { id: "enable", width: 1 },
        { id: "register", width: 8 },
        { id: "counter", width: 8 },
        { id: "address", width: 4 },
        { id: "write-enable", width: 1 },
        { id: "ram-read", width: 8 },
      ],
      gates: [
        {
          id: "mux",
          kind: "mux",
          whenZero: "data",
          whenOne: "other",
          select: "select",
          output: "mux",
        },
        { id: "split", kind: "split", input: "mux", outputs: ["hi", "lo"] },
        { id: "concat", kind: "concat", inputs: ["hi", "lo"], output: "joined" },
        { id: "resolve", kind: "resolve", inputs: ["data", "other"], output: "resolved" },
        {
          id: "register",
          kind: "register",
          data: "joined",
          clock: "clock",
          reset: "reset",
          output: "register",
        },
        {
          id: "counter",
          kind: "counter",
          clock: "clock",
          reset: "reset",
          enable: "enable",
          output: "counter",
        },
        {
          id: "ram",
          kind: "ram",
          address: "address",
          writeData: "data",
          writeEnable: "write-enable",
          clock: "clock",
          readData: "ram-read",
          addressWidth: 4,
          dataWidth: 8,
        },
      ],
      sourceMap: emptySourceMap,
    };
    const design: PackedHdlDesign = { name: "stateful", netlist, ports: [] };
    const systemVerilog = packedDesignToSystemVerilog(design);
    const vhdl = packedDesignToVhdl(design);
    expect(systemVerilog).toMatch(/always_ff @\(posedge net_clock\)/);
    expect(systemVerilog).toContain("logic [7:0] state_ram [0:15]");
    expect(systemVerilog.match(/assign net_resolved/g)).toHaveLength(2);
    expect(vhdl).toContain("type state_ram_type is array (0 to 15)");
    expect(vhdl).toContain("net_hi <= net_mux(7 downto 4)");
  });

  it("matches the packed engine over the exhaustive 4-bit binary adder domain", () => {
    for (let a = 0; a < 16; a++) {
      for (let b = 0; b < 16; b++) {
        const engine = new PackedEngineV2(adderNetlist);
        engine.setInput("main/input-a", {
          width: 4,
          bits: a.toString(2).padStart(4, "0").split("") as never,
        });
        engine.setInput("main/input-b", {
          width: 4,
          bits: b.toString(2).padStart(4, "0").split("") as never,
        });
        expect(engine.settle().values["main.y"]?.bits.join("")).toBe(
          ((a + b) & 15).toString(2).padStart(4, "0"),
        );
      }
    }
  });

  it.skipIf(skipOptionalHdlTool("iverilog"))(
    "passes iverilog syntax and binary equivalence",
    () => {
      const source = join(temp, "packed_adder.sv");
      writeFileSync(
        source,
        `${packedDesignToSystemVerilog(adder)}
module testbench;
  logic [3:0] a, b;
  wire [3:0] y;
  packed_adder dut(.port_a(a), .port_b(b), .port_y(y));
  integer i, j;
  initial begin
    for (i = 0; i < 16; i = i + 1) for (j = 0; j < 16; j = j + 1) begin
      a = i; b = j; #1;
      if (y !== ((i + j) & 15)) $fatal(1, "adder mismatch");
    end
  end
endmodule
`,
      );
      execFileSync("iverilog", [
        "-g2012",
        "-s",
        "testbench",
        "-o",
        join(temp, "packed-adder"),
        source,
      ]);
      execFileSync(join(temp, "packed-adder"));
    },
  );

  it.skipIf(skipOptionalHdlTool("ghdl"))("passes GHDL VHDL-2008 analysis", () => {
    const source = join(temp, "packed_adder.vhd");
    writeFileSync(source, packedDesignToVhdl(adder));
    execFileSync("ghdl", ["-a", "--std=08", source], { cwd: temp });
  });
});

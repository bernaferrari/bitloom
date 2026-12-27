import { exportVerilog } from "../export/verilog";
import { chipBoundary, partGeom, type ChipPin } from "../model/library";
import type { Circuit, Project } from "../model/types";

const allowed = new Set([
  "number",
  "switch",
  "probe",
  "const",
  "chip",
  "split",
  "merge",
  "and",
  "nand",
  "or",
  "xor",
]);

function checkPorts(pins: ChipPin[], expected: Record<string, number>) {
  if (
    pins.length !== Object.keys(expected).length ||
    pins.some(({ partId, width }) => expected[partId] !== width)
  )
    throw Error("Expected a 32-bit adder with inputs a, b, cin and outputs sum, carry, v.");
}

// The editor can emit X on an open socket. A two-state proof must never get
// that freedom, even on a wire that none of the sample cases observes.
function checkHierarchy(project: Project, top: Circuit) {
  const seen = new Set<string>();
  const visiting = new Set<string>();
  function visit(c: Circuit) {
    if (seen.has(c.id)) return;
    if (visiting.has(c.id)) throw Error(`Recursive chip ${c.id}.`);
    visiting.add(c.id);
    const parts = new Map(c.parts.map((p) => [p.id, p]));
    if (parts.size !== c.parts.length) throw Error(`Duplicate part in ${c.id}.`);
    for (const p of c.parts) {
      if (!allowed.has(p.kind)) throw Error(`Unsupported component ${c.id}.${p.id} (${p.kind}).`);
      if (p.kind === "chip") {
        const id = String(p.props.circuit);
        const child = project.circuits[id];
        if (!child || child.id !== id) throw Error(`Missing chip ${id}.`);
        visit(child);
      } else if (p.kind === "const" && !Number.isSafeInteger(p.props.value)) {
        throw Error(`Invalid constant ${c.id}.${p.id}.`);
      }
    }

    const drivers = new Map(c.wires.map((w) => [`${w.to.part}.${w.to.pin}`, w.from.part]));
    const checked = new Set<string>();
    const active = new Set<string>();
    function trace(id: string) {
      if (checked.has(id)) return;
      if (active.has(id)) throw Error(`Feedback at ${c.id}.${id}.`);
      const part = parts.get(id);
      if (!part) throw Error(`Missing driver ${c.id}.${id}.`);
      active.add(id);
      for (const pin of partGeom(part, project).pins) {
        if (pin.dir !== "in") continue;
        const key = `${id}.${pin.id}`;
        const driver = drivers.get(key);
        if (!driver) throw Error(`Connect ${c.id}.${key} before exporting.`);
        trace(driver);
      }
      active.delete(id);
      checked.add(id);
    }
    for (const p of c.parts) trace(p.id);
    visiting.delete(c.id);
    seen.add(c.id);
  }
  visit(top);
}

/** Preserve each student's gate hierarchy. Only the external port names are fixed. */
export function exportAdderHDL(project: Project): string {
  const root = project.circuits[project.main];
  if (!root || root.id !== "wide") throw Error("Open the 32-bit adder before exporting.");
  const { inputs, outputs } = chipBoundary(root);
  checkPorts(inputs, { a: 32, b: 32, cin: 1 });
  checkPorts(outputs, { sum: 32, carry: 1, v: 1 });
  checkHierarchy(project, root);
  const ports = new Set([...inputs, ...outputs].map((pin) => pin.partId));
  const wide = {
    ...root,
    parts: root.parts.map((p) => (ports.has(p.id) ? { ...p, label: p.id } : p)),
  };
  const result = exportVerilog({ ...project, circuits: { ...project.circuits, wide } }, "wide");
  if (!result.source || !result.topModule)
    throw Error(result.diagnostics.map((d) => d.message).join("\n"));

  return `// Bitloom 32-bit adder lab. Save as bitloom-adder.v.
// Simulate: iverilog -g2012 -s bitloom_tb -o adder.vvp bitloom-adder.v && vvp adder.vvp
// Synthesize: yosys -p 'read_verilog bitloom-adder.v; synth -top bitloom_adder; check -assert; stat'
// Prove: yosys -p 'read_verilog -formal bitloom-adder.v; prep -top bitloom_compare -flatten; check -assert; sat -verify -prove mismatch 0 -show-ports'
\`timescale 1ns/1ps
\`default_nettype none
module bitloom_adder(
  input wire [31:0] a, b,
  input wire cin,
  output wire [31:0] sum,
  output wire carry, v
);
  ${result.topModule} student (.a(a), .b(b), .cin(cin), .sum(sum), .carry(carry), .v(v));
endmodule

${result.source}
${harness}`;
}

// Model unsigned and signed addition separately so the reference shares no
// assumptions about the student's slices or carry path.
const harness = `\`ifndef SYNTHESIS
module bitloom_compare(
  input wire [31:0] a, b,
  input wire cin,
  output wire [33:0] actual, expected,
  output wire mismatch
);
  wire [32:0] unsigned_total = {1'b0, a} + {1'b0, b} + cin;
  wire [32:0] signed_total = {a[31], a} + {b[31], b} + cin;
  wire overflow = signed_total[32] ^ signed_total[31];
  assign expected = {overflow, unsigned_total};
  bitloom_adder dut (.a(a), .b(b), .cin(cin), .sum(actual[31:0]), .carry(actual[32]), .v(actual[33]));
  assign mismatch = actual != expected;
endmodule

\`ifndef FORMAL
module bitloom_tb;
  reg [31:0] a, b;
  reg cin;
  wire [33:0] actual, expected;
  wire mismatch;
  integer count, i, seed;
  bitloom_compare compare (a, b, cin, actual, expected, mismatch);

  task check_case(input [31:0] lhs, rhs, input carry_in);
    begin
      a = lhs;
      b = rhs;
      cin = carry_in;
      #1;
      if (actual !== expected)
        $fatal(1, "a=%h b=%h cin=%b: expected V=%b C=%b sum=%h, got V=%b C=%b sum=%h",
          a, b, cin, expected[33], expected[32], expected[31:0], actual[33], actual[32], actual[31:0]);
      count = count + 1;
    end
  endtask

  initial begin
    count = 0;
    seed = 4816;
    check_case(0, 0, 0);
    check_case(0, 0, 1);
    check_case(32'h7fffffff, 0, 1);
    check_case(32'h7fffffff, 1, 0);
    check_case(32'h80000000, 32'h80000000, 0);
    check_case(32'hffffffff, 32'hffffffff, 1);
    for (i = 4; i <= 32; i = i + 4)
      check_case(32'hffffffff >> (32 - i), 1, 0);
    for (i = 0; i < 256; i = i + 1)
      check_case($random(seed), $random(seed), i[0]);
    $display("PASS %0d cases", count);
    $finish;
  end
endmodule
\`endif
\`endif
\`default_nettype wire
`;

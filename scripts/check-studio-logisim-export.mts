#!/usr/bin/env -S pnpm exec tsx
// Checks the actual studio exporter against a separately supplied reference binary.
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { exportStandardLogisimCircuit } from "../apps/web/src/editor/studioStandardLogisimExport.ts";
import type { Gate, Netlist } from "../packages/simulator-js/src/engine.ts";

const cases: {
  name: string;
  netlist: Netlist;
  rows: { inputs: Record<string, string>; outputs: Record<string, string> }[];
}[] = [];
const input = (id: string): Gate => ({ id, kind: "INPUT", inputs: [], output: id, drive: "0" });
const output = (id: string, node: string): Gate => ({
  id,
  kind: "OUTPUT",
  inputs: [node],
  output: id,
});
for (const kind of ["NOT", "BUF", "AND", "OR", "XOR", "NAND", "NOR", "XNOR"] as const) {
  const unary = kind === "NOT" || kind === "BUF";
  const gates: Gate[] = [
    input("A"),
    ...(unary ? [] : [input("B")]),
    { id: "g", kind, inputs: unary ? ["A"] : ["A", "B"], output: "g" },
    output("Y", "g"),
  ];
  const rows = [];
  for (const a of [0, 1])
    for (const b of unary ? [0] : [0, 1]) {
      const value = {
        NOT: 1 - a,
        BUF: a,
        AND: a & b,
        OR: a | b,
        XOR: a ^ b,
        NAND: 1 - (a & b),
        NOR: 1 - (a | b),
        XNOR: 1 - (a ^ b),
      }[kind];
      rows.push({
        inputs: { A: String(a), ...(unary ? {} : { B: String(b) }) },
        outputs: { Y: String(value) },
      });
    }
  cases.push({
    name: `gate_${kind}`,
    netlist: { gates, nodes: gates.map((gate) => gate.output) },
    rows,
  });
}
// Fan-out and reconvergence: Y = (A AND B) OR ((NOT A) AND C).
const network: Gate[] = [
  input("A"),
  input("B"),
  input("C"),
  { id: "n", kind: "NOT", inputs: ["A"], output: "n" },
  { id: "ab", kind: "AND", inputs: ["A", "B"], output: "ab" },
  { id: "nc", kind: "AND", inputs: ["n", "C"], output: "nc" },
  { id: "mux", kind: "OR", inputs: ["ab", "nc"], output: "mux" },
  output("Y", "mux"),
];
cases.push({
  name: "reconvergent",
  netlist: { gates: network, nodes: network.map((gate) => gate.output) },
  rows: [0, 1].flatMap((a) =>
    [0, 1].flatMap((b) =>
      [0, 1].map((c) => ({
        inputs: { A: String(a), B: String(b), C: String(c) },
        outputs: { Y: String(a ? b : c) },
      })),
    ),
  ),
});
// Independent paths cross in the exported wire grid; they must never short.
const crossing: Gate[] = [input("A"), input("B"), output("Y", "B"), output("Z", "A")];
cases.push({
  name: "crossing",
  netlist: { gates: crossing, nodes: crossing.map((gate) => gate.output) },
  rows: [0, 1].flatMap((a) =>
    [0, 1].map((b) => ({
      inputs: { A: String(a), B: String(b) },
      outputs: { Y: String(b), Z: String(a) },
    })),
  ),
});

const work = mkdtempSync(join(tmpdir(), "signal-foundry-logisim-export-"));
try {
  const exports = cases.map((test) => {
    const parts = test.netlist.gates.map((gate) => ({
      id: gate.id,
      typeId: `C-${gate.kind}`,
      label: gate.id,
    }));
    const result = exportStandardLogisimCircuit(test.name, parts, test.netlist);
    if (!result.ok) throw new Error(result.issues[0]?.message);
    return result.xml;
  });
  const xml =
    exports[0]!.slice(0, exports[0]!.indexOf("  <circuit")) +
    exports
      .map((xml) => xml.slice(xml.indexOf("  <circuit"), xml.lastIndexOf("</project>")))
      .join("") +
    "</project>\n";
  const fixture = join(work, "exported.circ");
  writeFileSync(fixture, xml);
  const manifest = join(work, "vectors.json");
  writeFileSync(
    manifest,
    JSON.stringify({
      version: "4.1.0",
      sha256: "fe6386a3217a591bcc311a4eda49e1f43a389b499dd3d0f6f40f344fc85f2577",
      fixture,
      rows: cases.flatMap((test) => test.rows.map((row) => ({ circuit: test.name, ...row }))),
    }),
  );
  const run = spawnSync(
    process.execPath,
    ["scripts/check-logisim-truth-reference.mjs", ...process.argv.slice(2), "--cases", manifest],
    { encoding: "utf8", timeout: 40_000 },
  );
  if (run.error || run.status !== 0)
    throw new Error(`${run.error ?? "Export reference failed"}\n${run.stdout}\n${run.stderr}`);
  process.stdout.write(run.stdout);
} finally {
  rmSync(work, { recursive: true, force: true });
}

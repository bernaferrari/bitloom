import type { Netlist } from "@signal-foundry/simulator-js";
import type { LogisimExportResult } from "@signal-foundry/logisim-compat";

type Part = Readonly<{ id: unknown; typeId: string; label?: string }>;
const GATES: Readonly<Record<string, { name: string; depth: number; inputs: number }>> = {
  NOT: { name: "NOT Gate", depth: 30, inputs: 1 },
  BUF: { name: "Buffer", depth: 20, inputs: 1 },
  AND: { name: "AND Gate", depth: 50, inputs: 2 },
  OR: { name: "OR Gate", depth: 50, inputs: 2 },
  XOR: { name: "XOR Gate", depth: 60, inputs: 2 },
  NAND: { name: "NAND Gate", depth: 60, inputs: 2 },
  NOR: { name: "NOR Gate", depth: 60, inputs: 2 },
  XNOR: { name: "XNOR Gate", depth: 70, inputs: 2 },
};
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const fail = (message: string): LogisimExportResult => ({
  ok: false,
  issues: [{ code: "unsupported-component", path: "circuit", message }],
});

export function standardLogisimExportIssue(parts: readonly Part[]): string | null {
  const allowed = new Set([
    "C-INPUT",
    "C-OUTPUT",
    ...Object.keys(GATES).map((kind) => `C-${kind}`),
  ]);
  const unsupported = parts.find((part) => !allowed.has(part.typeId));
  return unsupported
    ? `Standard Logisim export does not yet support ${unsupported.typeId}. Use native round-trip export to preserve this board.`
    : null;
}

/** Export electrically equivalent scalar wiring using measured Logisim anchors.
 * Components face east in one row; each net has a separate routing row below it.
 * Unique vertical channels make crossings independent of endpoint/T-join rules.
 * Native geometry is deliberately retained by the separate round-trip exporter.
 */
export function exportStandardLogisimCircuit(
  name: string,
  parts: readonly Part[],
  netlist: Netlist,
): LogisimExportResult {
  const issue = standardLogisimExportIssue(parts);
  if (issue) return fail(issue);
  const byId = new Map(parts.map((part) => [String(part.id), part]));
  if (
    byId.size !== parts.length ||
    netlist.gates.length !== parts.length ||
    new Set(netlist.gates.map((gate) => gate.id)).size !== parts.length
  )
    return fail("The scalar netlist does not match the visible circuit.");
  const componentXml: string[] = [];
  const wireXml: string[] = [];
  const nets = new Map<string, { x: number; y: number }[]>();
  const labels = new Set<string>();
  const labelFor = (part: Part, fallback: string) => {
    const base = (part.label || fallback)
      .replace(/[^A-Za-z0-9_]/g, "_")
      .replace(/^[^A-Za-z_]/, "_$&");
    let label = base;
    for (let suffix = 2; labels.has(label); suffix++) label = `${base}_${suffix}`;
    labels.add(label);
    return label;
  };
  const wire = (ax: number, ay: number, bx: number, by: number) => {
    if (ax !== bx || ay !== by) wireXml.push(`    <wire from="(${ax},${ay})" to="(${bx},${by})"/>`);
  };
  const attach = (node: string, x: number, y: number, channel: number) => {
    wire(x, y, channel, y);
    const endpoints = nets.get(node) ?? [];
    endpoints.push({ x: channel, y });
    nets.set(node, endpoints);
  };
  for (const [index, gate] of netlist.gates.entries()) {
    const part = byId.get(gate.id);
    const spec = GATES[gate.kind];
    if (
      !part ||
      part.typeId !== `C-${gate.kind}` ||
      (!spec && gate.kind !== "INPUT" && gate.kind !== "OUTPUT")
    )
      return fail(`Unsupported scalar elaboration for ${gate.id}.`);
    const inputCount = gate.kind === "INPUT" ? 0 : gate.kind === "OUTPUT" ? 1 : spec!.inputs;
    if (
      gate.inputs.length !== inputCount ||
      gate.outputs?.length ||
      (gate.width !== undefined && gate.width !== 1)
    )
      return fail(`Unsupported pin configuration for ${gate.id}.`);
    if ([gate.output, ...gate.inputs].some((node) => !node || !netlist.nodes.includes(node)))
      return fail(`Missing net for ${gate.id}.`);
    const x = 200 + index * 200;
    const y = 100;
    if (gate.kind === "INPUT" || gate.kind === "OUTPUT") {
      if (gate.kind === "INPUT" && gate.drive !== undefined && !["0", "1"].includes(gate.drive))
        return fail("Standard scalar inputs need a binary initial value.");
      const type = gate.kind === "INPUT" ? "input" : "output";
      const label = labelFor(part, `${type}_${index + 1}`);
      componentXml.push(
        `    <comp lib="0" loc="(${x},${y})" name="Pin"><a name="type" val="${type}"/><a name="label" val="${escape(label)}"/><a name="facing" val="${type === "input" ? "east" : "west"}"/>${type === "input" ? `<a name="initial" val="${gate.drive ?? "0"}"/>` : ""}</comp>`,
      );
      attach(
        type === "input" ? gate.output : gate.inputs[0]!,
        x,
        y,
        x + (type === "input" ? 20 : -20),
      );
    } else {
      componentXml.push(
        `    <comp lib="1" loc="(${x},${y})" name="${spec!.name}"><a name="facing" val="east"/>${spec!.inputs === 2 ? '<a name="inputs" val="2"/><a name="size" val="50"/>' : ""}</comp>`,
      );
      gate.inputs.forEach((node, inputIndex) => {
        const py = y + (spec!.inputs === 1 ? 0 : inputIndex === 0 ? -20 : 20);
        const px = x - spec!.depth;
        attach(node, px, py, px - (spec!.inputs === 2 && inputIndex === 0 ? 40 : 20));
      });
      attach(gate.output, x, y, x + 20);
    }
  }
  let row = 0;
  for (const endpoints of nets.values()) {
    if (endpoints.length < 2) continue;
    const y = 220 + row++ * 30;
    for (const endpoint of endpoints) wire(endpoint.x, endpoint.y, endpoint.x, y);
    wire(
      Math.min(...endpoints.map((point) => point.x)),
      y,
      Math.max(...endpoints.map((point) => point.x)),
      y,
    );
  }
  return {
    ok: true,
    issues: [],
    xml: [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<project source="4.1.0" version="1.0">',
      '  <lib desc="#Wiring" name="0"/>',
      '  <lib desc="#Gates" name="1"/>',
      `  <main name="${escape(name)}"/>`,
      `  <circuit name="${escape(name)}">`,
      ...componentXml,
      ...wireXml,
      "  </circuit>",
      "</project>",
      "",
    ].join("\n"),
  };
}

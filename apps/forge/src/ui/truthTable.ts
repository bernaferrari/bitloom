import { LIBRARY, mask } from "../model/library";
import { electricalRevision, type ElectricalRevision } from "../sim/electrics";
import type { Part, Project } from "../model/types";
import { Engine } from "../sim/engine";

type Row = { ins: number[]; outs: { v: number; u: number; w: number }[] };
interface Table {
  inputs: Part[];
  outputs: Part[];
  rows: Row[];
  sequential: boolean;
}
const tables = new WeakMap<ElectricalRevision, Map<string, Table>>();
const widthOf = (p: Part) =>
  Number(p.props.bits ?? (p.kind === "number" || p.kind === "probe" || p.kind === "hex" ? 4 : 1));
const inputWidth = (p: Part) => (p.kind === "number" ? widthOf(p) : 1);

/** Keep the visual top-to-bottom order even when two terminals cross during a drag.
 * A column permutation changes row numbers, but it does not require any simulation. */
function reorder(table: Table, inputs: Part[], outputs: Part[]): Table {
  const positions = (parts: Part[], previous: Part[]) => {
    const indices = new Map(previous.map((p, i) => [p.id, i]));
    return parts.map((p) => indices.get(p.id)!);
  };
  const ins = positions(inputs, table.inputs);
  const outs = positions(outputs, table.outputs);
  if (ins.every((n, i) => n === i) && outs.every((n, i) => n === i)) {
    return { ...table, inputs, outputs };
  }
  const rows: Row[] = [];
  for (const row of table.rows) {
    const values = ins.map((i) => row.ins[i]!);
    const index = values.reduce((n, v, i) => (n << inputWidth(inputs[i]!)) | v, 0);
    rows[index] = { ins: values, outs: outs.map((i) => row.outs[i]!) };
  }
  return { inputs, outputs, rows, sequential: table.sequential };
}

/** Enumerate on an isolated engine so exploration never steps the student's circuit. */
export function computeTruthTable(project: Project, active: string) {
  const circuit = project.circuits[active]!;
  const sorted = [...circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
  const inputs = sorted.filter(
    (p) => p.kind === "switch" || p.kind === "number" || p.kind === "button",
  );
  const outputs = sorted.filter((p) => LIBRARY[p.kind]?.boundary === "output" || p.kind === "hex");
  const totalBits = inputs.reduce((s, p) => s + inputWidth(p), 0);
  if (!inputs.length || !outputs.length) return { error: "bottom.noInputs" as const };
  if (totalBits > 10) return { error: "bottom.tooMany" as const };
  const revision = electricalRevision(project);
  const cache = tables.get(revision) ?? new Map<string, Table>();
  const existing = cache.get(active);
  if (existing) return reorder(existing, inputs, outputs);
  const e = new Engine();
  e.compile(project, active);
  const failure = () => ({
    error: e.settleFailure === "budget" ? ("diag.budget" as const) : ("diag.oscillating" as const),
  });
  if (e.oscillating) return failure();
  const rows: Row[] = [];
  const sequential = e.nodes.some((n) => n.def.category === "memory") || e.stats().loops;
  for (let n = 0; n < 1 << totalBits; n++) {
    let shift = totalBits;
    const ins: number[] = [];
    for (const p of inputs) {
      const w = inputWidth(p);
      shift -= w;
      const v = (n >> shift) & mask(w);
      ins.push(v);
      e.setInput(p.id, v);
      if (e.oscillating) return failure();
    }
    const outs = outputs.map((p) => {
      const w = widthOf(p);
      const { v, u } = e.value(e.netAt(p.id, "i", "in"), w);
      return { v, u, w };
    });
    rows.push({ ins, outs });
  }
  const result = { inputs, outputs, rows, sequential };
  cache.set(active, result);
  tables.set(revision, cache);
  return result;
}

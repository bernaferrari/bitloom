import { LIBRARY, mask } from "../model/library";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";

/** Enumerate on an isolated engine so exploration never steps the student's circuit. */
export function computeTruthTable(project: Project, active: string) {
  const circuit = project.circuits[active]!;
  const sorted = [...circuit.parts].sort((a, b) => a.y - b.y || a.x - b.x);
  const inputs = sorted.filter(
    (p) => p.kind === "switch" || p.kind === "number" || p.kind === "button",
  );
  const outputs = sorted.filter((p) => LIBRARY[p.kind]?.boundary === "output" || p.kind === "hex");
  const widthOf = (p: (typeof sorted)[number]) =>
    Number(
      p.props.bits ?? (p.kind === "number" || p.kind === "probe" ? 4 : p.kind === "hex" ? 4 : 1),
    );
  const totalBits = inputs.reduce((s, p) => s + (p.kind === "number" ? widthOf(p) : 1), 0);
  if (!inputs.length || !outputs.length) return { error: "bottom.noInputs" as const };
  if (totalBits > 10) return { error: "bottom.tooMany" as const };
  const e = new Engine();
  e.compile(project, active);
  const rows: { ins: number[]; outs: { v: number; u: number; w: number }[] }[] = [];
  const sequential = e.nodes.some((n) => n.def.category === "memory") || e.stats().loops;
  for (let n = 0; n < 1 << totalBits; n++) {
    let shift = totalBits;
    const ins: number[] = [];
    for (const p of inputs) {
      const w = p.kind === "number" ? widthOf(p) : 1;
      shift -= w;
      const v = (n >> shift) & mask(w);
      ins.push(v);
      e.setInput(p.id, v);
    }
    const outs = outputs.map((p) => {
      const w = widthOf(p);
      const { v, u } = e.value(e.netAt(p.id, "i", "in"), w);
      return { v, u, w };
    });
    rows.push({ ins, outs });
  }
  return { inputs, outputs, rows, sequential };
}

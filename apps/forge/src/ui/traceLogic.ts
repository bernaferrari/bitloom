import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { computeTruthTable } from "./truthTable";

export function traceOutput(circuit: Circuit, id: string, selectedInput?:number) {
  const output = circuit.parts.find((p) => p.id === id);
  if (!output || (output.kind !== "led" && output.kind !== "probe" && !circuit.wires.some(w=>w.to.part===id))) return null;
  const parts = new Map(circuit.parts.map((p) => [p.id, p]));
  const incoming = new Map<string, Wire[]>();
  for (const wire of circuit.wires) {
    const list = incoming.get(wire.to.part) ?? [];
    list.push(wire);
    incoming.set(wire.to.part, list);
  }
  const wires: Wire[] = [];
  const sources: { part: Part; pin: string }[] = [];
  const path: Part[] = [output];
  const seen = new Set([id]);
  for (const part of path) {
    if (part !== output && LIBRARY[part.kind]?.category !== "gates") continue;
    for (const wire of incoming.get(part.id) ?? []) {
      if(part===output && part.kind==="mux" && selectedInput!==undefined && /^d[0-9]+$/.test(wire.to.pin) && wire.to.pin!=="d"+selectedInput)continue;
      const driver = parts.get(wire.from.part);
      if (!driver) continue;
      if (wires.length >= 64) return null;
      wires.push(wire);
      if (!sources.some((s) => s.part === driver && s.pin === wire.from.pin)) {
        sources.push({ part: driver, pin: wire.from.pin });
      }
      if (!seen.has(driver.id)) {
        seen.add(driver.id);
        path.push(driver);
      }
    }
  }
  return { path, wires, sources };
}

// Charge each placed instance against the budget, even when it shares a definition.
// A missing or recursive child also disqualifies the graph from automatic exploration.
export function canExplore(project: Project) {
  let remaining = 64;
  function visit(id: string): boolean {
    const circuit = project.circuits[id];
    if (!circuit || circuit.parts.length > remaining) return false;
    remaining -= circuit.parts.length;
    return circuit.parts.every((p) => {
      if (p.kind === "chip") return visit(String(p.props.circuit));
      if (p.kind === "probe") return Number(p.props.bits) === 1;
      return ["switch", "const", "led"].includes(p.kind) || LIBRARY[p.kind]?.category === "gates";
    });
  }
  return visit(project.main);
}

// Search the real simulator's results. Only offer a change for a settled,
// known output in a small combinational circuit.
export function outputCases(project: Project, id: string) {
  const c = project.circuits[project.main]!;
  if (!canExplore(project) || c.parts.filter((p) => p.kind === "switch").length > 6) return null;
  const data = computeTruthTable(project, project.main);
  if ("error" in data || data.sequential) return null;
  const column = data.outputs.findIndex((p) => p.id === id);
  if (column < 0) return null;
  return {
    inputs: data.inputs,
    rows: data.rows.map((row) => ({ ins: row.ins, value: row.outs[column]! })),
  };
}
export function closestChange(
  data: NonNullable<ReturnType<typeof outputCases>>,
  current: number[],
  output: number,
) {
  const baseline = data.rows.find((row) => row.ins.every((bit, i) => bit === current[i]));
  if (!baseline || baseline.value.u || baseline.value.v !== output) return null;
  let best: number[] | null = null,
    cost = Infinity;
  for (const { ins, value } of data.rows) {
    if (value.u || value.v === output) continue;
    const changes = ins.reduce((n, bit, i) => n + Number(bit !== current[i]), 0);
    if (changes && changes < cost) {
      best = ins;
      cost = changes;
    }
  }
  return best;
}

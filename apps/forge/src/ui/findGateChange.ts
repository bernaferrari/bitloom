import type { Circuit, Part, Project } from "../model/types";
import { canExplore } from "./traceLogic";
import { computeTruthTable } from "./truthTable";

// These gates use the same pin names, geometry and properties, including input bubbles.
const families = [
  ["and", "or", "xor", "nand", "nor", "xnor"],
  ["not", "buf"],
];

function alternatives(part: Part) {
  if (part.locked || Number(part.props.bits ?? 1) !== 1) return;
  return families.find((family) => family.includes(part.kind));
}

export function hasEditableGate(project: Project) {
  return (
    !project.levelId &&
    !project.workshop &&
    project.circuits[project.main]?.parts.some((part) => alternatives(part))
  );
}

export interface Suggestion {
  before: Part;
  after: Part;
}

export function replaceGate(circuit: Circuit, { before, after }: Suggestion): Circuit {
  return { ...circuit, parts: circuit.parts.map((part) => (part === before ? after : part)) };
}

// Only invoked on request. Use the isolated simulator for the complete table, not just
// the selected gate's truth function. A gate may feed several outputs or reconverge.
export function findGateChange(project: Project, row: number, output: number): Suggestion | null {
  const main = project.main;
  const circuit = project.circuits[main];
  if (
    !circuit ||
    !hasEditableGate(project) ||
    !canExplore(project) ||
    circuit.parts.filter((part) => part.kind === "switch").length > 3
  )
    return null;
  const data = computeTruthTable(project, main);
  if (
    "error" in data ||
    data.sequential ||
    !data.rows[row]?.outs[output] ||
    data.rows.some((r) => r.outs.some((o) => o.w !== 1 || o.u))
  )
    return null;

  for (const before of circuit.parts) {
    for (const kind of alternatives(before) ?? []) {
      if (before.kind === kind) continue;
      const change = { before, after: { ...before, kind } };
      const next = replaceGate(circuit, change);
      const result = computeTruthTable(
        {
          ...project,
          circuits: { ...project.circuits, [main]: next },
        },
        main,
      );
      if ("error" in result || result.sequential) continue;
      if (
        result.rows.every((r, i) =>
          r.outs.every((o, j) => {
            const original = data.rows[i]!.outs[j]!.v;
            return !o.u && o.v === (i === row && j === output ? 1 - original : original);
          }),
        )
      )
        return change;
    }
  }
  return null;
}

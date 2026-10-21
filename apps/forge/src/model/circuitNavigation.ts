import type { Project } from "./types";

/** Find a concrete placement path; unused definitions remain standalone workbenches. */
export function firstInstancePath(project: Project, target: string): { instances: string[]; circuits: string[] } | null {
  const visit = (circuitId: string, instances: string[], circuits: string[]): ReturnType<typeof firstInstancePath> => {
    if (circuitId === target) return { instances, circuits };
    const circuit = project.circuits[circuitId];
    if (!circuit) return null;
    for (const part of circuit.parts) {
      if (part.kind !== "chip") continue;
      const child = String(part.props.circuit);
      if (circuits.includes(child) || child === circuitId) continue;
      const found = visit(child, [...instances, part.id], [...circuits, circuitId]);
      if (found) return found;
    }
    return null;
  };
  return visit(project.main, [], []);
}

/** A stale path after undo/delete falls back to the active standalone circuit safely. */
export function simulationContext(project: Project, active: string, trail: readonly string[], instances: readonly string[]) {
  const root = instances.length ? trail[trail.length - instances.length] : active;
  let current = root;
  for (const id of instances) {
    const part = current && project.circuits[current]?.parts.find((candidate) => candidate.id === id && candidate.kind === "chip");
    if (!part) return { root: active, path: [] as string[] };
    current = String(part.props.circuit);
  }
  return current === active && root ? { root, path: instances } : { root: active, path: [] as string[] };
}

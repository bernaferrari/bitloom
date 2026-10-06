import type { ProjectDocument } from "@signal-foundry/project-model";
import { loadProject, saveProject } from "./projectStore";

/** Ignore stale navigation IDs rather than mounting an unknown circuit. */
export function resolveActiveCircuitId(
  project: ProjectDocument | null,
  preferredId?: string | null,
): string | null {
  if (!project) return null;
  if (preferredId && project.circuits.some((circuit) => circuit.id === preferredId))
    return preferredId;
  if (project.circuits.some((circuit) => circuit.id === project.activeCircuitId))
    return project.activeCircuitId;
  return project.circuits[0]?.id ?? null;
}

/** Sheet navigation is local context, including for viewers; preserve the latest artifact. */
export function selectProjectCircuit(
  projectId: string,
  circuitId: string,
): { circuitId: string; persisted: boolean } | null {
  const current = loadProject(projectId);
  const selected = current?.circuits.find((circuit) => circuit.id === circuitId);
  if (!current || current.id !== projectId || !selected) return null;
  if (current.activeCircuitId === selected.id) return { circuitId: selected.id, persisted: true };
  try {
    saveProject({
      ...current,
      activeCircuitId: selected.id,
      updatedAt: new Date().toISOString(),
    });
    return { circuitId: selected.id, persisted: true };
  } catch {
    // A full or unavailable store must not prevent inspecting another valid sheet.
    return { circuitId: selected.id, persisted: false };
  }
}

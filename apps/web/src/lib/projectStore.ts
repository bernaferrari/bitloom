import { createCircuitId } from "@signal-foundry/core";
import {
  createEmptyProject,
  validateProject,
  type CircuitDocument,
  type ProjectDocument,
} from "@signal-foundry/project-model";

const STORAGE_KEY = "circuit-studio.m0.projects";

type StoreShape = Record<string, ProjectDocument>;

function readAll(): StoreShape {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoreShape;
  } catch {
    return {};
  }
}

function writeAll(data: StoreShape): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Merge validated project documents without replacing unrelated local projects. */
export function mergeProjects(projects: readonly ProjectDocument[]): void {
  const all = readAll();
  for (const project of projects) all[project.id] = project;
  writeAll(all);
}

export function saveProject(project: ProjectDocument): void {
  const all = readAll();
  all[project.id] = project;
  writeAll(all);
}

export function loadProject(id: string): ProjectDocument | null {
  return readAll()[id] ?? null;
}

export function createAndSaveProject(name = "Untitled"): ProjectDocument {
  const project = createEmptyProject({ name });
  saveProject(project);
  return project;
}

export function listProjects(): ProjectDocument[] {
  return Object.values(readAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listValidProjects(): ProjectDocument[] {
  return listProjects().map((project) => {
    const result = validateProject(project);
    if (!result.ok) {
      const id = typeof project.id === "string" ? project.id : "unknown";
      const issue = result.error[0];
      throw new Error(
        `Cannot back up project ${id}: ${issue?.path || issue?.message || "invalid project"}`,
      );
    }
    return result.value;
  });
}

export function addCircuitToProject(
  projectId: string,
  name = "Circuit",
): { project: ProjectDocument; circuitId: string } | null {
  const project = loadProject(projectId);
  if (!project) return null;
  const circuitId = createCircuitId();
  const circuit: CircuitDocument = {
    id: circuitId,
    name,
    components: [],
    wires: [],
  };
  const next: ProjectDocument = {
    ...project,
    updatedAt: new Date().toISOString(),
    circuits: [...project.circuits, { id: circuitId, name }],
    activeCircuitId: circuitId,
    circuitDocuments: { ...project.circuitDocuments, [circuitId]: circuit },
  };
  saveProject(next);
  return { project: next, circuitId };
}

import type { Project } from "../model/types";

const originals = new WeakMap<Project, Project>();
export function rememberExploration(after: Project, before: Project) {
  originals.set(after, before);
}
/** Inspecting is not editing. Persist the original until the document actually changes. */
export function persistentProject(project: Project): Project {
  let original = originals.get(project);
  while (original) { project = original; original = originals.get(project); }
  return project;
}

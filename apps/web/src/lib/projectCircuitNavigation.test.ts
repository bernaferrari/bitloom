import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBoardCrossingExample, createEmptyProject } from "@signal-foundry/project-model";
import { addCircuitToProject, loadProject, saveProject } from "./projectStore";
import { resolveActiveCircuitId, selectProjectCircuit } from "./projectCircuitNavigation";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const twoSheets = () => {
  const project = createEmptyProject({ name: "Joined chip" });
  saveProject(project);
  const child = addCircuitToProject(project.id, "Chip")!;
  return { project: child.project, mainId: project.activeCircuitId!, childId: child.circuitId };
};

describe("project circuit navigation", () => {
  it("restores the chosen Studio sheet after reload and entering its child again", () => {
    const { project, mainId, childId } = twoSheets();
    expect(project.metadata.playFirstMachineCircuitId).toBeUndefined();
    expect(selectProjectCircuit(project.id, mainId)?.persisted).toBe(true);
    expect(resolveActiveCircuitId(loadProject(project.id))).toBe(mainId);
    expect(selectProjectCircuit(project.id, childId)?.persisted).toBe(true);
    expect(resolveActiveCircuitId(loadProject(project.id))).toBe(childId);
  });

  it("overlays navigation on the latest project without losing boards, sibling edits, or other projects", () => {
    const { project, mainId, childId } = twoSheets();
    const board = createBoardCrossingExample();
    const sibling = { ...project.circuitDocuments[childId]!, name: "Latest chip edit" };
    const latest = {
      ...project,
      name: "Recent rename",
      boards: [board],
      metadata: { ...project.metadata, note: "Recent note" },
      circuitDocuments: { ...project.circuitDocuments, [childId]: sibling },
    };
    const other = createEmptyProject({ name: "Other project" });
    saveProject(latest);
    saveProject(other);
    selectProjectCircuit(project.id, mainId);
    const reloaded = loadProject(project.id)!;
    expect(reloaded.activeCircuitId).toBe(mainId);
    expect(reloaded.name).toBe(latest.name);
    expect(reloaded.metadata).toEqual(latest.metadata);
    expect(reloaded.boards).toEqual([board]);
    expect(reloaded.circuits).toEqual(latest.circuits);
    expect(reloaded.circuitDocuments).toEqual(latest.circuitDocuments);
    expect(loadProject(other.id)).toEqual(other);
  });

  it("rejects missing sheets and resolves stale preferred or saved IDs to a valid view", () => {
    const { project, mainId, childId } = twoSheets();
    expect(selectProjectCircuit(project.id, "missing-sheet")).toBeNull();
    expect(selectProjectCircuit("missing-project", mainId)).toBeNull();
    expect(loadProject(project.id)).toEqual(project);
    expect(resolveActiveCircuitId(project, "missing-sheet")).toBe(childId);
    const stale = {
      ...project,
      activeCircuitId: "removed-sheet" as typeof project.activeCircuitId,
    };
    expect(resolveActiveCircuitId(stale)).toBe(mainId);
    expect(resolveActiveCircuitId(stale, childId)).toBe(childId);
    expect(resolveActiveCircuitId({ ...stale, circuits: [] })).toBeNull();
    expect(resolveActiveCircuitId(null, childId)).toBeNull();
  });

  it("keeps valid inspection navigation available when storage rejects the write", () => {
    const { project, mainId, childId } = twoSheets();
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("Quota exceeded");
    });
    const selected = selectProjectCircuit(project.id, mainId);
    expect(selected).toEqual({ circuitId: mainId, persisted: false });
    expect(resolveActiveCircuitId(loadProject(project.id), selected!.circuitId)).toBe(mainId);
    expect(loadProject(project.id)?.activeCircuitId).toBe(childId);
    expect(loadProject(project.id)?.circuitDocuments).toEqual(project.circuitDocuments);
  });

  it("does not rewrite a sheet that is already active", () => {
    const { project, childId } = twoSheets();
    const write = vi.spyOn(localStorage, "setItem");
    expect(selectProjectCircuit(project.id, childId)).toEqual({
      circuitId: childId,
      persisted: true,
    });
    expect(write).not.toHaveBeenCalled();
    expect(loadProject(project.id)).toEqual(project);
  });
});

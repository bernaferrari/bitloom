import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as collab from "@signal-foundry/collab";
import { createBoardCrossingExample } from "@signal-foundry/project-model";
import { foldSelectionToModule } from "./foldModule";
import {
  addCircuitToProject,
  createAndSaveProject,
  loadProject,
  saveProject,
} from "./projectStore";
import { toProjectCircuit } from "../editor/workspace/projectSnapshot";

vi.mock("@signal-foundry/collab", async (importOriginal) => {
  const actual = await importOriginal<typeof collab>();
  return { ...actual, saveDocToIdb: vi.fn(async () => true) };
});
beforeEach(() => {
  localStorage.clear();
  vi.mocked(collab.saveDocToIdb).mockReset().mockResolvedValue(true);
});
afterEach(() => {
  localStorage.clear();
});

describe("fold persistence across local asynchronous edits", () => {
  it("retains new boards, parent edits, sibling circuits and metadata saved during delayed IDB writes", async () => {
    const project = createAndSaveProject("Delayed fold");
    const parentId = project.activeCircuitId!;
    const parent = collab.createCircuitDoc(parentId, "Main");
    const source = collab.placeComponent(parent, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
    const not = collab.placeComponent(parent, "C-NOT", { x: 80, y: 0 });
    const sink = collab.placeComponent(parent, "C-OUTPUT", { x: 160, y: 0 }, { label: "Y" });
    collab.addWire(parent, [
      { x: 28, y: 14 },
      { x: 80, y: 14 },
    ]);
    collab.addWire(parent, [
      { x: 120, y: 14 },
      { x: 160, y: 14 },
    ]);
    let release!: (saved: boolean) => void;
    const pendingWrite = new Promise<boolean>((resolve) => {
      release = resolve;
    });
    vi.mocked(collab.saveDocToIdb).mockImplementationOnce(() => pendingWrite);
    const folding = foldSelectionToModule(
      project.id,
      "Inverter",
      collab.listComponents(parent),
      collab.listWires(parent),
      [source, not, sink],
      parentId,
    );
    try {
      await vi.waitFor(() => expect(collab.saveDocToIdb).toHaveBeenCalledOnce());
      const sibling = addCircuitToProject(project.id, "New sibling")!;
      const newer = collab.placeComponent(
        parent,
        "C-INPUT",
        { x: 300, y: 80 },
        { label: "Added while waiting" },
      );
      const parentBody = toProjectCircuit(collab.snapshotCircuit(parent));
      const board = createBoardCrossingExample();
      const current = {
        ...sibling.project,
        metadata: { ...sibling.project.metadata, newNote: "keep me" },
        boards: [board, { ...board, id: "other-board", name: "Other board" }],
        circuitDocuments: { ...sibling.project.circuitDocuments, [parentId]: parentBody },
      };
      saveProject(current);
      release(true);
      const result = await folding;
      expect(result).not.toBeNull();
      expect(collab.saveDocToIdb).toHaveBeenCalledTimes(2);
      const saved = loadProject(project.id)!;
      expect(saved.boards).toEqual(current.boards);
      expect(saved.metadata.newNote).toBe("keep me");
      expect(saved.activeCircuitId).toBe(sibling.circuitId);
      expect(saved.circuitDocuments[parentId]).toEqual(parentBody);
      expect(saved.circuitDocuments[parentId]!.components.map((part) => part.id)).toContain(newer);
      expect(saved.circuitDocuments[sibling.circuitId]).toEqual(
        current.circuitDocuments[sibling.circuitId],
      );
      expect(saved.circuits).toHaveLength(3);
      expect(saved.circuits.some((circuit) => circuit.id === result!.childCircuitId)).toBe(true);
      const child = saved.circuitDocuments[result!.childCircuitId]!;
      expect(child.components.map((part) => part.typeId)).toEqual(["C-INPUT", "C-NOT", "C-OUTPUT"]);
      expect(child.wires).toHaveLength(2);
      expect(result!.childComponents).toHaveLength(3);
      expect(result!.project).toEqual(saved);
    } finally {
      release(true);
      parent.doc.destroy();
    }
  });

  it("does not resurrect a project removed while a child write was pending", async () => {
    const project = createAndSaveProject("Removed during fold");
    const parent = collab.createCircuitDoc(project.activeCircuitId!, "Main");
    const source = collab.placeComponent(parent, "C-INPUT", { x: 0, y: 0 });
    let release!: (saved: boolean) => void;
    const pendingWrite = new Promise<boolean>((resolve) => {
      release = resolve;
    });
    vi.mocked(collab.saveDocToIdb).mockImplementationOnce(() => pendingWrite);
    const folding = foldSelectionToModule(
      project.id,
      "Child",
      collab.listComponents(parent),
      [],
      [source],
      parent.circuitId,
    );
    try {
      await vi.waitFor(() => expect(collab.saveDocToIdb).toHaveBeenCalledOnce());
      localStorage.removeItem("circuit-studio.m0.projects");
      release(true);
      expect(await folding).toBeNull();
      expect(loadProject(project.id)).toBeNull();
    } finally {
      release(true);
      parent.doc.destroy();
    }
  });
});

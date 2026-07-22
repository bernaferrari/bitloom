
import { describe, expect, it, beforeEach } from "vitest";
import { createCircuitDoc, placeComponent, addWire, listComponents } from "@circuit-studio/collab";
import { createAndSaveProject, loadProject } from "./projectStore";
import { foldSelectionToModule } from "./foldModule";

describe("foldSelectionToModule e2e", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates child circuit and keeps parent active", async () => {
    const project = createAndSaveProject("FoldE2E");
    const parentId = project.circuits[0]!.id;
    const doc = createCircuitDoc(parentId as never, "Main");
    const a = placeComponent(doc, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
    const n = placeComponent(doc, "C-NOT", { x: 80, y: 0 });
    const y = placeComponent(doc, "C-OUTPUT", { x: 160, y: 0 }, { label: "Y" });
    addWire(doc, [
      { x: 28, y: 14 },
      { x: 80, y: 14 },
    ]);
    addWire(doc, [
      { x: 120, y: 14 },
      { x: 160, y: 14 },
    ]);
    const comps = listComponents(doc);
    const ids = comps.map((c) => c.id as string);
    const result = await foldSelectionToModule(
      project.id,
      "Inverter",
      comps,
      // wires list from doc
      // @ts-expect-error listWires shape
      (await import("@circuit-studio/collab")).listWires(doc),
      ids,
      parentId,
    );
    expect(result).not.toBeNull();
    expect(result!.childName).toBe("Inverter");
    expect(result!.componentCount).toBe(3);
    expect(result!.project.activeCircuitId).toBe(parentId);
    expect(result!.project.circuits.some((c) => c.id === result!.childCircuitId)).toBe(true);
    const reloaded = loadProject(project.id)!;
    expect(reloaded.circuits.length).toBeGreaterThanOrEqual(2);
    expect(reloaded.circuits.some((c) => c.name === "Inverter")).toBe(true);
  });
});

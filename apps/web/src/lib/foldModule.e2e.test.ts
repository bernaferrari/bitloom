import { describe, expect, it, beforeEach } from "vitest";
import {
  createCircuitDoc,
  placeComponent,
  addWire,
  listComponents,
  listWires,
} from "@signal-foundry/collab";
import {
  addCircuitToProject,
  createAndSaveProject,
  loadProject,
  saveProject,
} from "./projectStore";
import { foldSelectionToModule } from "./foldModule";
import { componentWorldPins } from "../editor/document/componentGeometry";
import { toProjectCircuit } from "../editor/workspace/projectSnapshot";

describe("foldSelectionToModule e2e", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each(
    ["C-LED", "C-PIXEL"].flatMap((typeId) =>
      ([0, 90, 180, 270] as const).map((rotation) => ({ typeId, rotation })),
    ),
  )(
    "exposes $typeId output without moving its $rotation-degree signal connection",
    async ({ typeId, rotation }) => {
      const project = createAndSaveProject("Lamp fold");
      const parentId = project.circuits[0]!.id;
      const doc = createCircuitDoc(parentId, "Main");
      placeComponent(doc, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
      placeComponent(doc, typeId, { x: 160, y: 0 }, { label: "Q0", rotation });
      const components = listComponents(doc);
      const inputPin = componentWorldPins(components[0]!)[0]!;
      const lampPin = componentWorldPins(components[1]!)[0]!;
      addWire(doc, [inputPin, lampPin]);
      const result = await foldSelectionToModule(
        project.id,
        "Lamp",
        components,
        listWires(doc),
        components.map((c) => String(c.id)),
        parentId,
      );
      const output = result!.childComponents.find((c) => c.typeId === "C-OUTPUT")!;
      expect(output.label).toBe("Q0");
      const outputPin = componentWorldPins({ ...output, rotation: 0 })[0]!;
      const points = result!.childWires[0]!.points;
      expect(points.slice(-2)).toEqual([outputPin.x, outputPin.y]);
      expect(result!.selectedWireIds).toHaveLength(1);
    },
  );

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
      (await import("@signal-foundry/collab")).listWires(doc),
      ids,
      parentId,
    );
    expect(result).not.toBeNull();
    expect(result!.childName).toBe("Inverter");
    expect(result!.componentCount).toBe(3);
    expect(result!.selectedWireIds).toHaveLength(2);
    expect(result!.project.activeCircuitId).toBe(parentId);
    expect(result!.project.circuits.some((c) => c.id === result!.childCircuitId)).toBe(true);
    expect(result!.project.circuitDocuments[result!.childCircuitId]?.components).toHaveLength(3);
    expect(result!.project.circuitDocuments[result!.childCircuitId]?.wires).toHaveLength(2);
    const reloaded = loadProject(project.id)!;
    expect(reloaded.circuits.length).toBeGreaterThanOrEqual(2);
    expect(reloaded.circuits.some((c) => c.name === "Inverter")).toBe(true);
    expect(reloaded.circuitDocuments[result!.childCircuitId]?.components).toHaveLength(3);
    expect(reloaded.circuitDocuments[result!.childCircuitId]?.wires).toHaveLength(2);
  });

  it("round-trips semantic fields and includes wires by authoritative rotated pin geometry", async () => {
    const project = createAndSaveProject("Lossless fold");
    const parentId = project.circuits[0]!.id;
    const nested = addCircuitToProject(project.id, "Nested")!;
    const nestedDoc = createCircuitDoc(nested.circuitId as never, "Nested");
    placeComponent(nestedDoc, "C-INPUT", { x: 0, y: 0 }, { label: "A" });
    placeComponent(nestedDoc, "C-OUTPUT", { x: 100, y: 0 }, { label: "Y" });
    const nestedComponents = listComponents(nestedDoc);
    saveProject({
      ...nested.project,
      activeCircuitId: parentId,
      circuitDocuments: {
        ...nested.project.circuitDocuments,
        [nested.circuitId]: toProjectCircuit({
          circuitId: nested.circuitId,
          name: "Nested",
          components: nestedComponents,
          wires: [],
        }),
      },
    });

    const doc = createCircuitDoc(parentId as never, "Main");
    const source = "def invert(a) -> (y):\n  y = not a\n";
    const codeId = placeComponent(
      doc,
      "C-CODE",
      { x: 40, y: 80 },
      {
        label: "Logic",
        code: source,
        rotation: 90,
        locked: true,
        layerId: "L2",
        zIndex: 7,
      },
    );
    const subId = placeComponent(
      doc,
      "C-SUBCIRCUIT",
      { x: 260, y: 80 },
      {
        label: "Nested instance",
        refCircuitId: nested.circuitId,
        layerId: "L2",
        zIndex: 9,
      },
    );
    const components = listComponents(doc);
    const library = { [nested.circuitId]: { components: nestedComponents } };
    const code = components.find((component) => component.id === codeId)!;
    const sub = components.find((component) => component.id === subId)!;
    const driver = componentWorldPins(code, library).find((pin) => pin.dir === "out")!;
    const receiver = componentWorldPins(sub, library).find((pin) => pin.dir === "in")!;
    addWire(doc, [driver, receiver], { bitWidth: 4, label: "result", layerId: "L2" });
    // These points lie inside the wide code block, but do not terminate on pins.
    addWire(doc, [
      { x: code.x + 12, y: code.y + 12 },
      { x: code.x + 24, y: code.y + 12 },
    ]);

    const result = await foldSelectionToModule(
      project.id,
      "Semantic child",
      components,
      listWires(doc),
      [codeId, subId],
      parentId,
    );

    expect(result).not.toBeNull();
    const foldedCode = result!.childComponents.find((component) => component.typeId === "C-CODE")!;
    expect(foldedCode).toMatchObject({
      rotation: 90,
      code: source,
      locked: true,
      layerId: "L2",
      zIndex: 7,
    });
    expect(
      result!.childComponents.find((component) => component.typeId === "C-SUBCIRCUIT"),
    ).toMatchObject({
      refCircuitId: nested.circuitId,
      layerId: "L2",
      zIndex: 9,
    });
    expect(result!.childWires).toHaveLength(1);
    expect(result!.childWires[0]).toMatchObject({ bitWidth: 4, label: "result", layerId: "L2" });
    const persisted = loadProject(project.id)!.circuitDocuments[result!.childCircuitId]!;
    expect(
      persisted.components.find((component) => component.typeId === "C-CODE")?.properties,
    ).toMatchObject({
      code: source,
      locked: true,
      layerId: "L2",
    });
    expect(persisted.wires[0]?.properties).toMatchObject({
      bitWidth: 4,
      label: "result",
      layerId: "L2",
    });
  });
});

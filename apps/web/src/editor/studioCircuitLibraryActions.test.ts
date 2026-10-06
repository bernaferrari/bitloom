import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  getActiveLayerId,
  listJunctions,
  listLayers,
  listWires,
  placeComponent,
  type YComponent,
  type YWire,
} from "@signal-foundry/collab";
import { createCircuitId, createComponentId, createWireId } from "@signal-foundry/core";
import { createEmptyProject } from "@signal-foundry/project-model";
import { checkMission, missionById } from "../lib/missions";
import { scoreMachineCircuit } from "../lib/testing/scoreMachineCircuit";
import { componentWorldPins } from "./document/componentGeometry";
import { playCounterDisplayProject } from "./playCounterDisplayProject";
import {
  createStudioCircuitLibraryActions,
  type StudioCircuitLibraryEntry,
} from "./studioCircuitLibraryActions";
import { fromProjectCircuit, toProjectCircuit } from "./workspace/projectSnapshot";

const storageRead = vi.hoisted(() => vi.fn(async () => false));
vi.mock("@signal-foundry/collab", async (original) => ({
  ...(await original<typeof import("@signal-foundry/collab")>()),
  loadDocFromIdb: storageRead,
}));
afterEach(() => storageRead.mockReset().mockResolvedValue(false));

function actions(project: ReturnType<typeof createEmptyProject>, activeCircuitId: string) {
  let library: Record<string, StudioCircuitLibraryEntry> = {};
  const owner = createStudioCircuitLibraryActions({
    project: () => project,
    activeCircuitId,
    binding: () => undefined,
    library: () => library,
    setCircuitLibrary: (next) => {
      library = typeof next === "function" ? next(library) : next;
    },
  });
  return { ...owner, library: () => library };
}

describe("project-owned chip library definitions", () => {
  it("renders and simulates a newly forked counter before any cloned Yjs document exists", async () => {
    const project = createEmptyProject({ name: "My score" });
    const source = project.circuits[0]!.id;
    const child = createCircuitId();
    const counter = scoreMachineCircuit("counter");
    const childComponents = counter.components.map((component) => ({
      ...component,
      typeId: component.typeId === "C-LED" ? "C-OUTPUT" : component.typeId,
    }));
    project.circuits.push({ id: child, name: "Counter chip" });
    project.circuitDocuments[child] = toProjectCircuit({
      circuitId: child,
      name: "Counter chip",
      components: childComponents,
      wires: counter.wires,
    });
    const input: YComponent = {
      id: createComponentId(),
      typeId: "C-INPUT",
      x: 0,
      y: 100,
      rotation: 0,
      label: "CLK",
    };
    const chip: YComponent = {
      id: createComponentId(),
      typeId: "C-SUBCIRCUIT",
      x: 100,
      y: 100,
      rotation: 0,
      label: "My counter",
      refCircuitId: child,
    };
    const outputs: YComponent[] = Array.from({ length: 4 }, (_, bit) => ({
      id: createComponentId(),
      typeId: "C-LED",
      x: 400,
      y: 100 + bit * 60,
      rotation: 0,
      label: `Q${bit}`,
    }));
    const pins = componentWorldPins(chip, { [child]: { components: childComponents } });
    const wires: YWire[] = [
      {
        id: createWireId(),
        points: [
          28,
          114,
          pins.find((pin) => pin.name === "CLK")!.x,
          pins.find((pin) => pin.name === "CLK")!.y,
        ],
      },
      ...outputs.map((output) => {
        const pin = pins.find((port) => port.name === output.label)!;
        return { id: createWireId(), points: [pin.x, pin.y, output.x, output.y + 14] };
      }),
    ];
    project.circuitDocuments[source] = toProjectCircuit({
      circuitId: source,
      name: "My counter",
      components: [input, chip, ...outputs],
      wires,
    });
    const fork = playCounterDisplayProject(project, source, "en");
    const owner = actions(fork.project as ReturnType<typeof createEmptyProject>, fork.circuitId);
    await owner.refreshCircuitLibrary();
    const live = fromProjectCircuit(fork.project.circuitDocuments[fork.circuitId]!);
    const copiedChip = live.components.find((component) => component.typeId === "C-SUBCIRCUIT")!;
    expect(copiedChip.refCircuitId).not.toBe(child);
    expect(componentWorldPins(copiedChip, owner.library()).map((pin) => pin.name)).toEqual([
      "CLK",
      "Q0",
      "Q1",
      "Q2",
      "Q3",
    ]);
    const result = checkMission(
      missionById("sf.counter4")!,
      live.components,
      live.wires,
      owner.library(),
    );
    expect(result.ok, result.message).toBe(true);
    expect(result.passed).toBe(33);
    expect(live.wires).toEqual(fromProjectCircuit(project.circuitDocuments[source]!).wires);
  });

  it("retains active wire identities, junctions, floor state and component semantics while refreshing", async () => {
    const project = createEmptyProject({ name: "Live graph" });
    const id = project.activeCircuitId!;
    const binding = createCircuitDoc(id, "Main");
    const input = placeComponent(
      binding,
      "C-BUS8-INPUT",
      { x: 0, y: 0 },
      { label: "Source", inputValue: "10100101", rotation: 90, layerId: "L1", zIndex: 7 },
    );
    const output = placeComponent(
      binding,
      "C-BUS8-OUTPUT",
      { x: 200, y: 0 },
      { label: "Direct", layerId: "L1" },
    );
    const h = addWire(
      binding,
      [
        { x: 16, y: 72 },
        { x: 200, y: 16 },
      ],
      {
        bitWidth: 8,
        layerId: "L1",
        start: { componentId: input, pinId: "y", role: "source" },
        end: { componentId: output, pinId: "a", role: "target" },
      },
    );
    const v = addWire(
      binding,
      [
        { x: 100, y: -40 },
        { x: 100, y: 80 },
      ],
      { bitWidth: 8, layerId: "L1", busTap: { sourceWidth: 8, offset: 0, width: 8 } },
    );
    addJunction(binding, { x: 100, y: 16 }, [h, v]);
    let library: Record<string, StudioCircuitLibraryEntry> = {};
    const owner = createStudioCircuitLibraryActions({
      project: () => project,
      activeCircuitId: id,
      binding: () => binding,
      library: () => library,
      setCircuitLibrary: (next) => {
        library = typeof next === "function" ? next(library) : next;
      },
    });
    try {
      await owner.refreshCircuitLibrary();
      expect(library[id]!.wires).toEqual(listWires(binding));
      expect(library[id]!.junctions).toEqual(listJunctions(binding));
      expect(library[id]!.layers).toEqual(listLayers(binding));
      expect(library[id]!.activeLayerId).toBe(getActiveLayerId(binding));
      expect(library[id]!.components.find((part) => part.id === input)).toMatchObject({
        rotation: 90,
        inputValue: "10100101",
        zIndex: 7,
        layerId: "L1",
      });
    } finally {
      binding.doc.destroy();
    }
  });

  it("keeps the newer persisted Yjs definition ahead of an older project snapshot", async () => {
    const project = createEmptyProject({ name: "Chip" });
    const id = project.circuits[0]!.id;
    const saved = createCircuitDoc(id, "Newer");
    placeComponent(saved, "C-INPUT", { x: 40, y: 80 }, { label: "NEW" });
    const update = Y.encodeStateAsUpdate(saved.doc);
    storageRead.mockImplementation(async (_id: string, doc: Y.Doc) => {
      Y.applyUpdate(doc, update);
      return true;
    });
    const loaded = await actions(project, "other").loadCircuitSnapshot(id);
    expect(loaded?.components).toMatchObject([{ typeId: "C-INPUT", label: "NEW", x: 40, y: 80 }]);
    saved.doc.destroy();
  });

  it("retains durable project interfaces when IndexedDB is unavailable", async () => {
    const project = createEmptyProject({ name: "Chip" });
    const id = project.circuits[0]!.id;
    project.circuitDocuments[id] = {
      ...project.circuitDocuments[id]!,
      components: [
        {
          id: createComponentId(),
          typeId: "C-INPUT",
          position: { x: 40, y: 80 },
          rotation: 0,
          properties: { label: "EN" },
        },
      ],
    };
    storageRead.mockRejectedValue(new Error("IndexedDB unavailable"));
    expect((await actions(project, "other").loadCircuitSnapshot(id))?.components).toMatchObject([
      { label: "EN" },
    ]);
  });
});

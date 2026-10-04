import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import {
  createCircuitDoc,
  listComponents,
  listWires,
  restoreSnapshot,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { createEmptyProject, validateProject } from "@signal-foundry/project-model";
import { JsEngine } from "@signal-foundry/simulator-js";
import { circuitFileDocument, parseCircuitFile } from "./studioCircuitExport";
import {
  collectPortableCircuitModules,
  parsePortableCircuitFile,
  preparePortableCircuitImport,
} from "./portableCircuitModules";
import { applyPortableCircuitImport } from "./studioPortableCircuitImport";
import { applyCopyRemixJson } from "./studioExportMedia";
import {
  buildScalarCircuitNetlist,
  simulationSnapshotFromProject,
} from "./simulation/projectSimulation";
import { fromProjectCircuit, toProjectCircuit } from "./workspace/projectSnapshot";

const load = vi.hoisted(() => vi.fn(async () => false));
vi.mock("@signal-foundry/collab", async (original) => ({
  ...(await original<typeof import("@signal-foundry/collab")>()),
  loadDocFromIdb: load,
}));
afterEach(() => load.mockReset().mockResolvedValue(false));

function sheet(refCircuitId?: string) {
  return parseCircuitFile(
    JSON.stringify({
      components: [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        {
          id: "gate",
          typeId: refCircuitId ? "C-SUBCIRCUIT" : "C-NOT",
          x: 120,
          y: 0,
          ...(refCircuitId ? { refCircuitId } : {}),
        },
        { id: "y", typeId: "C-OUTPUT", x: 280, y: 0, label: "Y" },
      ],
      wires: [
        {
          id: "left",
          points: [28, 14, 120, 14],
          start: { componentId: "a", pinId: "y", role: "source" },
          end: { componentId: "gate", pinId: "a", role: "target" },
          junctionIds: ["j"],
        },
        {
          id: "right",
          points: [160, 14, 280, 14],
          start: { componentId: "gate", pinId: "y", role: "source" },
          end: { componentId: "y", pinId: "a", role: "target" },
        },
      ],
      junctions: [{ id: "j", x: 70, y: 14, wireIds: ["left"] }],
      layers: [
        { id: "L0", name: "Logic", visible: true, locked: false },
        { id: "notes", name: "Notes", visible: false, locked: true, color: "purple", z: 100 },
      ],
      activeLayerId: "L0",
    }),
  );
}

function creation() {
  const project = createEmptyProject({ name: "Portable inverter" });
  const leaf = createCircuitId();
  const parent = createCircuitId();
  const privateSheet = createCircuitId();
  const root = project.circuits[0]!.id;
  for (const [id, name, snapshot] of [
    [leaf, "Inverter", sheet()],
    [parent, "My chip", sheet(leaf)],
    [root, "Main", sheet(parent)],
    [privateSheet, "Private work", sheet()],
  ] as const) {
    project.circuitDocuments[id] = toProjectCircuit({ ...snapshot, circuitId: id, name });
    if (id !== root) project.circuits.push({ id, name });
  }
  return { project, root, leaf, parent, privateSheet };
}

describe("portable nested creations", () => {
  it("copies every reachable chip, excludes unrelated sheets, and remaps imports away from local definitions", async () => {
    const { project, root, parent, leaf, privateSheet } = creation();
    const active = fromProjectCircuit(project.circuitDocuments[root]!);
    const binding = createCircuitDoc(root, "Main");
    restoreSnapshot(binding, active);
    const writeClipboard = vi.fn();
    await applyCopyRemixJson({
      locale: () => "en",
      projectName: project.name,
      circuitName: "Main",
      project: () => project,
      binding: () => binding,
      listComponents: () => listComponents(binding),
      listWires: () => listWires(binding),
      writeClipboard,
      setStatus: vi.fn(),
      track: vi.fn(),
    });
    const payload = JSON.parse(writeClipboard.mock.calls[0]![0]);
    expect(payload.modules.map((module: { circuitId: string }) => module.circuitId)).toEqual([
      leaf,
      parent,
    ]);
    expect(payload.modules.map((module: { circuitId: string }) => module.circuitId)).not.toContain(
      privateSheet,
    );
    const target = createEmptyProject({ name: "Remix" });
    target.circuitDocuments[leaf] = {
      id: leaf,
      name: "My existing inverter",
      components: [],
      wires: [],
    };
    target.circuits.push({ id: leaf, name: "My existing inverter" });
    const result = preparePortableCircuitImport(
      parsePortableCircuitFile(JSON.stringify(payload)),
      target,
    );
    expect(result.modules.every((module) => ![leaf, parent].includes(module.circuitId))).toBe(true);
    expect(result.project.circuitDocuments[leaf]).toBe(target.circuitDocuments[leaf]);
    expect(result.modules[1]!.components[1]!.refCircuitId).toBe(result.modules[0]!.circuitId);
    expect(result.snapshot.components[1]!.refCircuitId).toBe(result.modules[1]!.circuitId);
    const imported = result.modules[0]!;
    expect(imported.wires[0]!.start!.componentId).toBe(imported.components[0]!.id);
    expect(imported.junctions![0]!.wireIds).toEqual([imported.wires[0]!.id]);
    expect(imported.wires[0]!.junctionIds).toEqual([imported.junctions![0]!.id]);
    expect(imported.layers).toEqual(payload.modules[0].layers);
    expect(fromProjectCircuit(result.project.circuitDocuments[imported.circuitId]!).layers).toEqual(
      imported.layers,
    );
    expect(validateProject(result.project).ok).toBe(true);
    binding.doc.destroy();
  });

  it("round-trips a nested inverter through file import and the production simulation seam", async () => {
    const { project, root } = creation();
    const active = fromProjectCircuit(project.circuitDocuments[root]!);
    const modules = await collectPortableCircuitModules(active.components, project);
    const file = {
      ...circuitFileDocument(project.name, "Main", active.components, active.wires, active),
      modules,
    };
    const target = createEmptyProject({ name: "Student remix" });
    const targetId = target.circuits[0]!.id;
    const binding = createCircuitDoc(targetId, "Main");
    let saved = target;
    const events: string[] = [];
    expect(
      applyPortableCircuitImport(parsePortableCircuitFile(JSON.stringify(file)), {
        binding,
        project: () => target,
        allowsType: () => true,
        moduleExists: () => false,
        reject: vi.fn(),
        save: (next) => {
          events.push("save");
          saved = next as typeof target;
        },
        publish: () => events.push("publish"),
        addLibrary: () => events.push("library"),
        restore: (snap) => {
          events.push("restore");
          restoreSnapshot(binding, snap);
        },
      }),
    ).toBe(true);
    expect(events).toEqual(["save", "publish", "library", "restore"]);
    expect(saved.metadata[`pendingCircuitCheckpoint:${targetId}`]).toBe("1");
    const snapshot = simulationSnapshotFromProject(saved)!;
    const netlist = buildScalarCircuitNetlist(snapshot);
    const input = netlist.gates.find(
      (gate) => gate.kind === "INPUT" && gate.id === String(snapshot.components[0]!.id),
    )!;
    const output = netlist.gates.find(
      (gate) => gate.kind === "OUTPUT" && gate.id === String(snapshot.components[2]!.id),
    )!;
    const engine = new JsEngine(netlist);
    for (const [value, expected] of [
      ["0", "1"],
      ["1", "0"],
      ["0", "1"],
    ] as const) {
      engine.setInput(input.id, value);
      engine.settle();
      expect(engine.get(output.output)).toBe(expected);
    }
    expect(snapshotCircuit(binding).components[1]!.refCircuitId).toBe(
      snapshot.components[1]!.refCircuitId,
    );
    binding.doc.destroy();
  });

  it("rejects missing, duplicate, recursive or malformed definitions before any mutation", async () => {
    const { project, root, leaf, parent } = creation();
    const active = fromProjectCircuit(project.circuitDocuments[root]!);
    const modules = await collectPortableCircuitModules(active.components, project);
    const file = { ...active, modules };
    for (const broken of [
      { ...file, modules: [] },
      { ...file, modules: [modules[0], modules[0]] },
      {
        ...file,
        modules: modules.map((module) =>
          module.circuitId === leaf ? { ...module, components: sheet(parent).components } : module,
        ),
      },
      { ...file, modules: [{ ...modules[0], wires: [{ points: [0, 0, NaN, 10] }] }, modules[1]] },
      { ...file, modules: [{ ...modules[0], modules: [] }, modules[1]] },
    ])
      expect(() => parsePortableCircuitFile(JSON.stringify(broken))).toThrow();
    expect(await collectPortableCircuitModules([], undefined)).toEqual([]);
    await expect(collectPortableCircuitModules(active.components, undefined)).rejects.toThrow(
      /unavailable/,
    );
    const recursive = {
      ...project,
      circuitDocuments: {
        ...project.circuitDocuments,
        [leaf]: toProjectCircuit({ ...sheet(parent), circuitId: leaf, name: "Recursive chip" }),
      },
    };
    await expect(collectPortableCircuitModules(active.components, recursive)).rejects.toThrow(
      /Recursive/,
    );
    const { [leaf]: _missing, ...remaining } = project.circuitDocuments;
    await expect(
      collectPortableCircuitModules(active.components, { ...project, circuitDocuments: remaining }),
    ).rejects.toThrow(/missing/);
  });

  it("exports the latest persisted chip rather than an older project copy", async () => {
    const { project, root, leaf } = creation();
    const binding = createCircuitDoc(leaf, "Updated inverter");
    restoreSnapshot(binding, {
      ...sheet(),
      components: sheet().components.map((component) => ({
        ...component,
        label: component.typeId === "C-NOT" ? "Latest edit" : component.label,
      })),
    });
    const bytes = Y.encodeStateAsUpdate(binding.doc);
    load.mockImplementation(async (id: string, document: Y.Doc) => {
      if (id !== leaf) return false;
      Y.applyUpdate(document, bytes);
      return true;
    });
    const modules = await collectPortableCircuitModules(
      fromProjectCircuit(project.circuitDocuments[root]!).components,
      project,
    );
    expect(modules.find((module) => module.circuitId === leaf)!.components[1]!.label).toBe(
      "Latest edit",
    );
    binding.doc.destroy();
  });

  it("prefers an interrupted module checkpoint over an older IndexedDB copy", async () => {
    const { project, root, leaf } = creation();
    const document = project.circuitDocuments[leaf]!;
    project.circuitDocuments[leaf] = {
      ...document,
      components: document.components.map((component) => ({
        ...component,
        properties: {
          ...component.properties,
          label: component.typeId === "C-NOT" ? "Recovered edit" : component.properties.label,
        },
      })),
    };
    project.metadata[`pendingCircuitCheckpoint:${leaf}`] = "1";
    const modules = await collectPortableCircuitModules(
      fromProjectCircuit(project.circuitDocuments[root]!).components,
      project,
    );
    expect(modules.find((module) => module.circuitId === leaf)!.components[1]!.label).toBe(
      "Recovered edit",
    );
    expect(load.mock.calls.some(([id]) => id === leaf)).toBe(false);
  });

  it("normalizes legacy point-only imports to valid editable project identifiers", () => {
    const target = createEmptyProject({ name: "Legacy file" });
    const prepared = preparePortableCircuitImport(
      parsePortableCircuitFile('{"components":[{"typeId":"C-NOT","x":10,"y":20}],"wires":[]}'),
      target,
    );
    const id = target.circuits[0]!.id;
    const project = {
      ...prepared.project,
      circuitDocuments: {
        [id]: toProjectCircuit({ ...prepared.snapshot, circuitId: id, name: "Main" }),
      },
    };
    expect(validateProject(project).ok).toBe(true);
  });

  it("keeps the current board unchanged when a nested part is forbidden or project persistence fails", async () => {
    const { project, root } = creation();
    const active = fromProjectCircuit(project.circuitDocuments[root]!);
    const modules = await collectPortableCircuitModules(active.components, project);
    const imported = parsePortableCircuitFile(JSON.stringify({ ...active, modules }));
    const binding = createCircuitDoc(createCircuitId());
    const save = vi.fn();
    const publish = vi.fn();
    const restore = vi.fn();
    const addLibrary = vi.fn();
    const reject = vi.fn();
    const ports = {
      binding,
      project: () => project,
      allowsType: (id: string) => id !== "C-NOT",
      moduleExists: () => false,
      reject,
      save,
      publish,
      addLibrary,
      restore,
    };
    expect(applyPortableCircuitImport(imported, ports)).toBe(false);
    expect(reject).toHaveBeenCalledWith("classroom.partUnavailable");
    expect(save).not.toHaveBeenCalled();
    expect(restore).not.toHaveBeenCalled();
    expect(() =>
      applyPortableCircuitImport(imported, {
        ...ports,
        allowsType: () => true,
        save: () => {
          throw new Error("disk full");
        },
      }),
    ).toThrow("disk full");
    expect(publish).not.toHaveBeenCalled();
    expect(addLibrary).not.toHaveBeenCalled();
    expect(restore).not.toHaveBeenCalled();
    binding.doc.destroy();
  });
});

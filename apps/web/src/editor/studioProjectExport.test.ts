import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addJunction,
  addWire,
  createCircuitDoc,
  placeComponent,
  setActiveLayerId,
  setLayers,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import {
  canonicalizeProject,
  createBoardCrossingExample,
  createEmptyProject,
  parseProject,
  serializeCanonical,
  type CircuitDocument,
  type ProjectDocument,
} from "@signal-foundry/project-model";
import { studioImportExportPorts } from "./studioAppSession";
import {
  createStudioImportExportActions,
  type StudioImportExportPorts,
} from "./studioImportExportActions";
import { toProjectCircuit } from "./workspace/projectSnapshot";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function downloadCapture() {
  let blob: Blob | undefined;
  const anchor = { href: "", download: "", click: vi.fn() };
  vi.stubGlobal("document", { createElement: vi.fn(() => anchor) });
  vi.spyOn(URL, "createObjectURL").mockImplementation((value) => {
    blob = value as Blob;
    return "blob:export-proof";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  return {
    anchor,
    read: async () => {
      const sections = (await blob!.text()).split(/^--- /m).slice(1);
      return new Map(
        sections.map((section) => {
          const end = section.indexOf("\n");
          const path = section.slice(0, end);
          return [
            path,
            path.endsWith(".json") ? JSON.parse(section.slice(end + 1)) : section.slice(end + 1),
          ];
        }),
      );
    },
  };
}

describe("fresh complete project export", () => {
  it("exports newly saved boards and the current real binding without losing another circuit", async () => {
    const initial = createEmptyProject({ name: "Initial name" });
    const childId = createCircuitId();
    const binding = createCircuitDoc(initial.activeCircuitId!, "Main");
    let live: ProjectDocument = initial;
    const status = vi.fn();
    const track = vi.fn();
    const ports = studioImportExportPorts({
      project: initial,
      projectLive: () => live,
      getBinding: () => binding,
      localeId: () => "en",
      circuitName: "Main",
      setStatus: status,
      track,
    });
    const actions = createStudioImportExportActions(ports);
    const capture = downloadCapture();
    try {
      setLayers(binding, [
        { id: "L1", name: "Logic floor", visible: true, locked: false, color: "#d6b362", z: 20 },
      ]);
      setActiveLayerId(binding, "L1");
      const source = placeComponent(
        binding,
        "C-INPUT",
        { x: 10, y: 20 },
        { label: "Live source", layerId: "L1", inputValue: "1" },
      );
      const direct = placeComponent(
        binding,
        "C-OUTPUT",
        { x: 100, y: 20 },
        { label: "Live sink", layerId: "L1" },
      );
      const horizontal = addWire(
        binding,
        [
          { x: 38, y: 34 },
          { x: 100, y: 34 },
        ],
        {
          layerId: "L1",
          start: { componentId: source, pinId: "y", role: "source" },
          end: { componentId: direct, pinId: "a", role: "target" },
        },
      );
      const vertical = addWire(
        binding,
        [
          { x: 60, y: 10 },
          { x: 60, y: 80 },
        ],
        { layerId: "L1" },
      );
      addJunction(binding, { x: 60, y: 34 }, [horizontal, vertical]);
      const child: CircuitDocument = {
        id: childId,
        name: "Preserved child",
        components: [
          {
            id: source,
            typeId: "C-NOT",
            position: { x: 50, y: 50 },
            rotation: 0,
            properties: { label: "Child body" },
          },
        ],
        wires: [],
      };
      const board = { ...createBoardCrossingExample(), name: "Latest copper" };
      live = {
        ...initial,
        name: "Live name",
        boards: [board, { ...board, id: "other-board", name: "Other board" }],
        circuits: [...initial.circuits, { id: child.id, name: child.name }],
        circuitDocuments: { ...initial.circuitDocuments, [childId]: child },
      };
      const saved = structuredClone(live);
      const actualCircuit = toProjectCircuit(snapshotCircuit(binding));
      actions.exportGit();
      expect(capture.anchor.click).toHaveBeenCalledOnce();
      expect(capture.anchor.download).toBe("live-name-git-folder.txt");
      const files = await capture.read();
      expect(files.size).toBe(4);
      const root = files.get("circuit-project.json");
      expect(root.boards).toHaveLength(2);
      expect(root.boards.find((item: { id: string }) => item.id === board.id).name).toBe(
        "Latest copper",
      );
      expect(files.get(`circuits/${binding.circuitId}.json`)).toEqual(actualCircuit);
      expect(files.get(`circuits/${childId}.json`)).toEqual(child);
      const reopened = parseProject(
        JSON.stringify({
          ...root,
          circuitDocuments: {
            [binding.circuitId]: files.get(`circuits/${binding.circuitId}.json`),
            [childId]: files.get(`circuits/${childId}.json`),
          },
        }),
      );
      expect(reopened.ok).toBe(true);
      if (!reopened.ok) throw new Error(JSON.stringify(reopened.error));
      const expected = canonicalizeProject({
        ...live,
        circuitDocuments: { ...live.circuitDocuments, [binding.circuitId]: actualCircuit },
      });
      expect(serializeCanonical(canonicalizeProject(reopened.value))).toBe(
        serializeCanonical(expected),
      );
      expect(live).toEqual(saved);
      expect(track).toHaveBeenCalledWith({ type: "export", kind: "git" });
      expect(status).toHaveBeenCalledOnce();
    } finally {
      binding.doc.destroy();
    }
  });

  it("retains the supported legacy project port while merging active circuit data", async () => {
    const project = createEmptyProject();
    const binding = createCircuitDoc(project.activeCircuitId!, "Main");
    const capture = downloadCapture();
    try {
      const source = placeComponent(
        binding,
        "C-INPUT",
        { x: 10, y: 20 },
        { label: "Legacy source" },
      );
      const livePorts = studioImportExportPorts({
        project,
        projectLive: () => project,
        getBinding: () => binding,
        localeId: () => "en",
        circuitName: "Main",
        setStatus: vi.fn(),
        track: vi.fn(),
      });
      const { currentProject: _accessor, ...ports }: StudioImportExportPorts = livePorts;
      createStudioImportExportActions(ports).exportGit();
      const files = await capture.read();
      expect(files.size).toBe(3);
      expect(files.get(`circuits/${binding.circuitId}.json`).components[0].id).toBe(source);
      expect(project.circuitDocuments[binding.circuitId]!.components).toHaveLength(0);
    } finally {
      binding.doc.destroy();
    }
  });
});

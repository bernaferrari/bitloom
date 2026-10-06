import { describe, expect, it } from "vitest";
import { createEmptyProject } from "./create";
import { exportProjectFolder } from "./gitExport";
import {
  createCircuitId,
  createComponentId,
  createJunctionId,
  createWireId,
} from "@signal-foundry/core";
import { createBoardCrossingExample } from "./boardExample";
import { canonicalizeProject, parseProject, serializeCanonical } from "./codec";
import type { CircuitDocument, ProjectDocument } from "./types";

describe("exportProjectFolder", () => {
  it("emits stable paths and sorted files", () => {
    const p = createEmptyProject({
      name: "Git Demo",
      now: () => new Date("2026-07-14T00:00:00.000Z"),
      random: () => 0,
    });
    const files = exportProjectFolder(p);
    const paths = files.map((f) => f.path);
    expect(paths).toEqual([...paths].sort((a, b) => a.localeCompare(b)));
    expect(paths).toContain("README.md");
    expect(paths).toContain("circuit-project.json");
    expect(paths.some((x) => x.startsWith("circuits/"))).toBe(true);
    const root = files.find((f) => f.path === "circuit-project.json")!;
    expect(root.content).toContain('"name": "Git Demo"');
    expect(exportProjectFolder(p)).toEqual(files);
  });

  it("merges active-sheet overrides while retaining other sheets, complete connectivity and all boards", () => {
    const initial = createEmptyProject({ name: "Physical machine", random: () => 0 });
    const mainId = initial.activeCircuitId!;
    const childId = createCircuitId(() => 0.1);
    const partId = createComponentId(() => 0.2);
    const wireId = createWireId(() => 0.3);
    const branchId = createWireId(() => 0.4);
    const junctionId = createJunctionId(() => 0.5);
    const main: CircuitDocument = {
      ...initial.circuitDocuments[mainId]!,
      components: [
        {
          id: partId,
          typeId: "C-INPUT",
          position: { x: 10, y: 20 },
          rotation: 0,
          properties: { label: "Live input", layerId: "L1", inputValue: "1" },
        },
      ],
      wires: [
        {
          id: wireId,
          points: [
            { x: 10, y: 20 },
            { x: 100, y: 20 },
          ],
          start: { componentId: partId, pinId: "y", role: "source" },
          junctionIds: [junctionId],
          properties: { layerId: "L1", bitWidth: 8 },
        },
        {
          id: branchId,
          points: [
            { x: 40, y: 10 },
            { x: 40, y: 80 },
          ],
          junctionIds: [junctionId],
        },
      ],
      junctions: [{ id: junctionId, position: { x: 40, y: 20 }, wireIds: [wireId, branchId] }],
      connectivity: { version: 1, legacyAmbiguousWireIds: [] },
      layers: [{ id: "L1", name: "Logic", visible: true, locked: false, color: "#d6b362", z: 5 }],
      activeLayerId: "L1",
    };
    const child: CircuitDocument = {
      id: childId,
      name: "Child",
      components: [
        {
          id: createComponentId(() => 0.6),
          typeId: "C-NOT",
          position: { x: 80, y: 50 },
          rotation: 90,
          properties: { label: "Preserved child" },
        },
      ],
      wires: [],
    };
    const board = createBoardCrossingExample();
    const project: ProjectDocument = {
      ...initial,
      metadata: { workspaceMode: "freeplay", purpose: "export trust" },
      circuits: [...initial.circuits, { id: child.id, name: child.name }],
      circuitDocuments: { ...initial.circuitDocuments, [child.id]: child },
      boards: [board, { ...board, id: "second-board", name: "Second board" }],
    };
    const original = structuredClone(project);
    const files = exportProjectFolder(project, { [mainId]: main });
    expect(files).toHaveLength(4);
    const contents = new Map(
      files.map((file) => [
        file.path,
        JSON.parse(file.path.endsWith(".json") ? file.content : "null"),
      ]),
    );
    const exportedMain = contents.get(`circuits/${mainId}.json`) as CircuitDocument;
    expect(exportedMain).toEqual(main);
    expect(contents.get(`circuits/${childId}.json`)).toEqual(child);
    expect(contents.get("circuit-project.json").boards).toHaveLength(2);
    const reconstructed = {
      ...contents.get("circuit-project.json"),
      circuitDocuments: {
        [mainId]: exportedMain,
        [childId]: contents.get(`circuits/${childId}.json`),
      },
    };
    const loaded = parseProject(JSON.stringify(reconstructed));
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) throw new Error(JSON.stringify(loaded.error));
    const expected = canonicalizeProject({
      ...project,
      circuitDocuments: { ...project.circuitDocuments, [mainId]: main },
    });
    expect(serializeCanonical(canonicalizeProject(loaded.value))).toBe(
      serializeCanonical(expected),
    );
    expect(project).toEqual(original);
    expect(exportProjectFolder(project, { [mainId]: main })).toEqual(files);
  });
});

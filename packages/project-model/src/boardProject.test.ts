import { createComponentId, createWireId } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { canonicalizeProject, createBoardCrossingExample, createEmptyProject, exportProjectFolder,
  parseProject, serializeCanonical, validateProject, validateBoard } from "./index";
import type { BoardDocument, ProjectDocument } from "./index";

function mappedProject(): ProjectDocument {
  const project = createEmptyProject({ name: "Mapped gates", random: () => 0 });
  const circuitId = project.activeCircuitId!;
  const first = createComponentId(() => 0.1);
  const second = createComponentId(() => 0.2);
  const circuit = { ...project.circuitDocuments[circuitId]!, components: [
    { id: first, typeId: "AND", position: { x: 0, y: 0 }, rotation: 0 as const, properties: {} },
    { id: second, typeId: "AND", position: { x: 80, y: 0 }, rotation: 0 as const, properties: {} },
  ] };
  const board: BoardDocument = { ...createBoardCrossingExample(),
    footprints: [{ id: "dual", name: "Two package pins", pads: [
      { id: "1", packagePin: "1", positionMm: { x: -2, y: 0 }, sizeMm: { x: 1, y: 1 }, shape: "circle", copperLayerIds: ["top"] },
      { id: "2", packagePin: "2", positionMm: { x: 2, y: 0 }, sizeMm: { x: 1, y: 1 }, shape: "circle", copperLayerIds: ["top"] },
    ] }],
    devices: [{ id: "u1", reference: "U1", footprintId: "dual", positionMm: { x: 20, y: 14 }, rotationDeg: 0,
      side: "top", pinBindings: [
        { circuitId, componentId: first, portId: "Y", packagePin: "1", unitId: "A" },
        { circuitId, componentId: second, portId: "A", packagePin: "2", unitId: "B" },
      ] }],
    nets: [{ id: "n1", name: "Gate A output", pins: [{ deviceId: "u1", packagePin: "1" }] },
      { id: "n2", name: "Gate B input", pins: [{ deviceId: "u1", packagePin: "2" }] }], tracks: [], vias: [],
  };
  return { ...project, circuitDocuments: { [circuitId]: circuit }, boards: [board] };
}

describe("physical project persistence", () => {
  it("round-trips boards and preserves stackup and route order through canonicalization", () => {
    const project = { ...createEmptyProject(), boards: [createBoardCrossingExample()] };
    const canonical = canonicalizeProject(project);
    const text = serializeCanonical(canonical);
    const parsed = parseProject(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error("Physical example failed round-trip");
    expect(serializeCanonical(canonicalizeProject(parsed.value))).toBe(text);
    expect(parsed.value.boards![0]!.stackup).toEqual(project.boards[0]!.stackup);
    expect(parsed.value.boards![0]!.tracks.find((track) => track.id === "underpass")!.pointsMm)
      .toEqual(project.boards[0]!.tracks.find((track) => track.id === "underpass")!.pointsMm);
  });

  it("keeps legacy projects valid without inventing a board", () => {
    const project = createEmptyProject();
    const parsed = parseProject(serializeCanonical(project));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.boards).toBeUndefined();
    expect(validateProject({ ...project, boards: [] }).ok).toBe(true);
  });

  it("preserves the complete board in the Git root export", () => {
    const project = { ...createEmptyProject(), boards: [createBoardCrossingExample()] };
    const root = exportProjectFolder(project).find((file) => file.path === "circuit-project.json")!;
    const data = JSON.parse(root.content) as { boards: BoardDocument[] };
    expect(data.boards[0]!.vias).toHaveLength(2);
    expect(data.boards[0]!.footprints[0]!.pads[0]!.drillDiameterMm).toBe(0.9);
  });

  it("rejects malformed board collections, duplicate board ids and missing logical owners", () => {
    const project = mappedProject();
    expect(validateProject({ ...project, boards: {} }).ok).toBe(false);
    expect(validateProject({ ...project, boards: [project.boards![0], project.boards![0]] }).ok).toBe(false);
    const board = project.boards![0]!;
    const device = board.devices[0]!;
    const broken = { ...board, devices: [{ ...device, pinBindings: [{ ...device.pinBindings[0], circuitId: "missing" }] }] };
    const result = validateProject({ ...project, boards: [broken] });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContainEqual(expect.objectContaining({ message: "Logical circuit is missing from project" }));
    const missingComponent = { ...board, devices: [{ ...device, pinBindings: [{ ...device.pinBindings[0], componentId: "missing" }] }] };
    const other = validateProject({ ...project, boards: [missingComponent] });
    if (!other.ok) expect(other.error).toContainEqual(expect.objectContaining({ message: "Logical component is missing from circuit" }));
    expect(other.ok).toBe(false);
  });
});

describe("logical units to physical packages", () => {
  it("supports two logical gate units in one physical package", () => {
    const project = mappedProject();
    expect(validateProject(project).ok).toBe(true);
    expect(project.boards![0]!.devices).toHaveLength(1);
    expect(project.boards![0]!.devices[0]!.pinBindings.map((binding) => binding.unitId)).toEqual(["A", "B"]);
  });

  it("rejects a logical port mapped to multiple physical pins", () => {
    const project = mappedProject();
    const board = project.boards![0]!;
    const device = board.devices[0]!;
    const duplicated = { ...board, devices: [{ ...device, pinBindings: [device.pinBindings[0], {
      ...device.pinBindings[0], packagePin: "2", unitId: "B",
    }] }] };
    expect(validateBoard(duplicated).ok).toBe(false);
  });

  it("rejects physical nets that split ports joined by explicit schematic connectivity", () => {
    const project = mappedProject();
    const circuitId = project.activeCircuitId!;
    const circuit = project.circuitDocuments[circuitId]!;
    const joined = { ...circuit, wires: [{ id: createWireId(), points: [{ x: 0, y: 0 }, { x: 80, y: 0 }],
      start: { componentId: circuit.components[0]!.id, pinId: "Y", role: "source" as const },
      end: { componentId: circuit.components[1]!.id, pinId: "A", role: "target" as const },
    }] };
    const result = validateProject({ ...project, circuitDocuments: { [circuitId]: joined } });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContainEqual(expect.objectContaining({ message: "Connected logical ports are assigned to different physical nets" }));
    const board = project.boards![0]!;
    const coherent = { ...board, nets: [{ ...board.nets[0]!, pins: [...board.nets[0]!.pins, ...board.nets[1]!.pins] }] };
    expect(validateProject({ ...project, circuitDocuments: { [circuitId]: joined }, boards: [coherent] }).ok).toBe(true);
  });
});

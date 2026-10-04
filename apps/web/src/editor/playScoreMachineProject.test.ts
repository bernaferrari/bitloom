import { describe, expect, it, vi } from "vitest";
import { createCircuitId, createComponentId, createWireId } from "@signal-foundry/core";
import { createEmptyProject } from "@signal-foundry/project-model";
import { playCounterDisplayProject } from "./playCounterDisplayProject";
import { forkScoreMachineCircuit, playScoreMachineProject } from "./playScoreMachineProject";
import { createPlayDirectionLauncher } from "./playDirectionProject";

function machine() {
  const project = createEmptyProject({ name: "My score" });
  const source = project.circuits[0]!.id;
  const chip = createCircuitId(); const nested = createCircuitId();
  const instance = (refCircuitId: string) => ({ id: createComponentId(), typeId: "C-SUBCIRCUIT", position: { x: 40, y: 80 }, rotation: 0 as const, properties: { refCircuitId, label: "Player chip", custom: "preserved" } });
  project.metadata = { experience: "play", playMachine: "score", playDirection: "visual", missionId: "sf.counter-display", playCounterDisplayCircuitId: source, custom: "keep me", playScoreCompleted: '["sf.counter4"]' };
  project.circuits.push({ id: chip, name: "Counter chip" }, { id: nested, name: "My memory" });
  project.circuitDocuments[nested] = { id: nested, name: "My memory", components: [], wires: [] };
  project.circuitDocuments[chip] = { id: chip, name: "Counter chip", components: [instance(nested)], wires: [] };
  const first = instance(chip); const second = instance(chip);
  project.circuitDocuments[source] = { ...project.circuitDocuments[source]!, components: [first, second], wires: [{ id: createWireId(), points: [{ x: 40, y: 94 }, { x: 160, y: 94 }], start: { componentId: first.id, pinId: "q" }, end: { componentId: second.id, pinId: "d" }, properties: { color: "player" } }] };
  return { project, source, chip, nested };
}

describe("Score Machine continuation copies", () => {
  it.each([playCounterDisplayProject, playScoreMachineProject])("isolates the whole chip graph while preserving actual wires and metadata", (advance) => {
    const { project, source, chip, nested } = machine();
    const before = structuredClone(project);
    const next = advance(project, source, "en");
    const document = next.project.circuitDocuments[next.circuitId]!;
    const copiedChip = document.components[0]!.properties.refCircuitId as string;
    const copiedNested = next.project.circuitDocuments[copiedChip]!.components[0]!.properties.refCircuitId as string;
    expect(copiedChip).not.toBe(chip); expect(copiedNested).not.toBe(nested);
    expect(document.components[1]!.properties.refCircuitId).toBe(copiedChip);
    expect(document.wires).toEqual(before.circuitDocuments[source]!.wires);
    expect(document.components[0]!.properties.custom).toBe("preserved");
    expect(next.project.metadata.custom).toBe("keep me");
    expect(next.project.metadata.playScoreCompleted).toBe('["sf.counter4"]');
    expect(next.project.circuitDocuments[source]).toEqual(before.circuitDocuments[source]);
    expect(next.project.circuitDocuments[chip]).toEqual(before.circuitDocuments[chip]);
    expect(next.project.circuitDocuments[nested]).toEqual(before.circuitDocuments[nested]);
    expect(next.project.circuits).toHaveLength(6);
    expect(project).toEqual(before);
    // Copies do not share mutable arrays/properties with the preserved original sheets.
    expect(document.wires).not.toBe(project.circuitDocuments[source]!.wires);
    expect(next.project.circuitDocuments[copiedChip]!.components).not.toBe(project.circuitDocuments[chip]!.components);
  });
  it("adds EN/RESET without wiring the solution and retries without losing edits", () => {
    const { project, source } = machine();
    const next = playScoreMachineProject(project, source, "en");
    const document = next.project.circuitDocuments[next.circuitId]!;
    expect(document.components.filter((component) => component.typeId === "C-INPUT").map((component) => component.properties.label)).toEqual(["EN", "RESET"]);
    expect(document.components.filter((component) => component.typeId === "C-INPUT").map((component) => component.properties.inputValue)).toEqual(["0", "0"]);
    expect(document.wires).toEqual(project.circuitDocuments[source]!.wires);
    const edited = { ...next.project, circuitDocuments: { ...next.project.circuitDocuments, [next.circuitId]: { ...document, name: "My edited machine" } } };
    const retry = playScoreMachineProject(edited, source, "pt-BR");
    expect(retry.circuitId).toBe(next.circuitId);
    expect(retry.project.circuitDocuments).toBe(edited.circuitDocuments);
    expect(retry.project.circuits).toBe(edited.circuits);
  });
  it("fails before changing the project if a referenced definition is missing", () => {
    const { project, source, nested } = machine();
    delete project.circuitDocuments[nested];
    const before = structuredClone(project);
    expect(() => playScoreMachineProject(project, source, "en")).toThrow("referenced chip");
    expect(project).toEqual(before);
  });
  it("copies a recursive reference safely without connecting it to the old graph", () => {
    const { project, source, chip, nested } = machine();
    project.circuitDocuments[nested] = { ...project.circuitDocuments[nested]!, components: [{ ...project.circuitDocuments[chip]!.components[0]!, properties: { refCircuitId: chip } }] };
    const next = forkScoreMachineCircuit(project, source, "Next");
    expect(next.summaries).toHaveLength(3);
    const copiedChip = next.documents[next.circuitId]!.components[0]!.properties.refCircuitId as string;
    const copiedNested = next.documents[copiedChip]!.components[0]!.properties.refCircuitId as string;
    expect(next.documents[copiedNested]!.components[0]!.properties.refCircuitId).toBe(copiedChip);
  });
});

describe("Score Machine transition gate", () => {
  it("advances the real display only when the current live check passes", async () => {
    const { project, source } = machine();
    const save = vi.fn(); const select = vi.fn(); let passed = false;
    const launch = createPlayDirectionLauncher({ snapshot: () => project, circuitId: source, name: () => "Next", canMutate: () => true, passed: () => passed, flush: async () => true, save, select, publish: vi.fn() });
    expect(await launch.continueVisual("sf.counter-display", "en")).toBe(true);
    expect(save).not.toHaveBeenCalled(); expect(select).not.toHaveBeenCalled();
    passed = true;
    expect(await launch.continueVisual("sf.counter-display", "en")).toBe(true);
    expect(save.mock.calls[0]![0].metadata.missionId).toBe("sf.score-controls");
    expect(save.mock.calls[0]![0].circuitDocuments[source]).toEqual(project.circuitDocuments[source]);
    expect(select).toHaveBeenCalledOnce();
  });
  it("does not consume a stale pass if edits invalidate it while flushing", async () => {
    const { project, source } = machine(); let passed = true; const save = vi.fn();
    const launch = createPlayDirectionLauncher({ snapshot: () => project, circuitId: source, name: () => "Next", canMutate: () => true, passed: () => passed, flush: async () => { passed = false; return true; }, save, select: vi.fn(), publish: vi.fn() });
    expect(await launch.continueVisual("sf.counter-display", "en")).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });
  it("keeps the final controls and standalone sound/program machines open", async () => {
    const { project, source } = machine(); const save = vi.fn();
    const launch = createPlayDirectionLauncher({ snapshot: () => project, circuitId: source, name: () => "Next", canMutate: () => true, passed: () => true, flush: async () => true, save, select: vi.fn(), publish: vi.fn() });
    expect(await launch.continueVisual("sf.score-controls", "en")).toBe(true);
    project.metadata = { ...project.metadata, playDirection: "sound" };
    expect(await launch.continueVisual("sf.pwm2", "en")).toBe(true);
    project.metadata = { ...project.metadata, playDirection: "programmable" };
    expect(await launch.continueVisual("sf.rv32i-sum", "en")).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });
});

import { describe, expect, it, vi } from "vitest";
import { createEmptyProject } from "@signal-foundry/project-model";
import { createCircuitId, createComponentId } from "@signal-foundry/core";
import { playDirectionProject, createPlayDirectionLauncher } from "./playDirectionProject";

function firstMachine() {
  const project = createEmptyProject({ name: "My factory" });
  const root = project.circuits[0]!.id;
  const chip = createCircuitId();
  project.metadata = { experience: "play", playCampaign: "first-hour-v1" };
  project.circuits.push({ id: chip, name: "My inverter" });
  project.circuitDocuments[chip] = { id: chip, name: "My inverter", components: [], wires: [] };
  project.circuitDocuments[root] = {
    ...project.circuitDocuments[root]!,
    components: [
      {
        id: createComponentId(),
        typeId: "C-SUBCIRCUIT",
        position: { x: 90, y: 70 },
        rotation: 0,
        properties: { refCircuitId: chip, label: "My chip" },
      },
    ],
  };
  return { project, root, chip };
}

describe("Play direction sheets", () => {
  it("does not navigate, publish, or consume launch hints when saving fails", async () => {
    const { project, root } = firstMachine();
    sessionStorage.setItem(`cs:seed:${project.id}`, "play-first-light");
    const publish = vi.fn();
    const select = vi.fn();
    const launch = createPlayDirectionLauncher({
      snapshot: () => project,
      circuitId: root,
      name: () => "Next",
      canMutate: () => true,
      passed: () => true,
      flush: async () => true,
      save: () => {
        throw new Error("Storage full");
      },
      publish,
      select,
    });
    await expect(launch("visual")).rejects.toThrow("Storage full");
    expect(publish).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(`cs:seed:${project.id}`)).toBe("play-first-light");
    expect(project.circuits).toHaveLength(2);
  });
  it("keeps read-only projects unchanged", async () => {
    const { project, root } = firstMachine();
    const save = vi.fn();
    const launch = createPlayDirectionLauncher({
      snapshot: () => project,
      circuitId: root,
      name: () => "Next",
      canMutate: () => false,
      passed: () => true,
      flush: async () => true,
      save,
      publish: vi.fn(),
      select: vi.fn(),
    });
    await expect(launch("sound")).rejects.toThrow("Workspace is not editable");
    expect(save).not.toHaveBeenCalled();
  });
  it("waits for the live document to save before taking the snapshot and switching", async () => {
    const { project, root } = firstMachine();
    const events: string[] = [];
    let finish!: (saved: boolean) => void;
    const pending = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    const launch = createPlayDirectionLauncher({
      circuitId: root,
      name: () => "Next",
      canMutate: () => true,
      passed: () => true,
      flush: () => pending,
      snapshot: () => {
        events.push("snapshot");
        return project;
      },
      save: () => {
        events.push("save");
      },
      publish: () => {
        events.push("publish");
      },
      select: () => {
        events.push("select");
      },
    });
    const action = launch("visual");
    expect(events).toEqual([]);
    finish(true);
    await action;
    expect(events).toEqual(["snapshot", "save", "publish", "select"]);
  });
  it("leaves the current sheet selected when its durable save fails", async () => {
    const { project, root } = firstMachine();
    const save = vi.fn();
    const select = vi.fn();
    const launch = createPlayDirectionLauncher({
      snapshot: () => project,
      circuitId: root,
      name: () => "Next",
      canMutate: () => true,
      passed: () => true,
      flush: async () => false,
      save,
      publish: vi.fn(),
      select,
    });
    await expect(launch("visual")).rejects.toThrow("Current machine could not be saved");
    expect(save).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
  });
  it.each(["visual", "sound", "programmable"] as const)(
    "preserves the first machine and reusable chips when starting %s",
    (direction) => {
      const { project, root, chip } = firstMachine();
      const before = structuredClone(project);
      const next = playDirectionProject(project, root, direction, "Next machine");
      expect(next.circuitId).not.toBe(root);
      expect(next.project.circuitDocuments[root]).toEqual(before.circuitDocuments[root]);
      expect(next.project.circuitDocuments[chip]).toEqual(before.circuitDocuments[chip]);
      expect(next.project.circuitDocuments[next.circuitId]?.components).toEqual([]);
      expect(next.project.activeCircuitId).toBe(next.circuitId);
      expect(next.project.metadata.playFirstMachineCircuitId).toBe(root);
      expect(next.project.circuits).toHaveLength(3);
      expect(project).toEqual(before);
    },
  );
  it("retries the same direction without erasing its in-progress board or duplicating sheets", () => {
    const { project, root } = firstMachine();
    const first = playDirectionProject(project, root, "visual", "Visual machine");
    first.project.circuitDocuments[first.circuitId]!.components = structuredClone(
      project.circuitDocuments[root]!.components,
    );
    const retry = playDirectionProject(first.project, first.circuitId, "visual", "Visual machine");
    expect(retry.circuitId).toBe(first.circuitId);
    expect(retry.project.circuits).toHaveLength(3);
    expect(retry.project.circuitDocuments).toEqual(first.project.circuitDocuments);
    expect(retry.project.metadata.playFirstMachineCircuitId).toBe(root);
  });
});

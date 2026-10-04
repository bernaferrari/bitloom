import { describe, expect, it, vi } from "vitest";
import { createEmptyProject } from "@signal-foundry/project-model";
import { createComponentId } from "@signal-foundry/core";
import { playCounterDisplayProject } from "./playCounterDisplayProject";
import { createPlayDirectionLauncher } from "./playDirectionProject";
import { resolveWorkspaceLaunch } from "./workspace/workspaceLaunch";

function fixture() {
  const project = createEmptyProject({ name: "Visual machine" });
  const source = project.circuits[0]!.id;
  project.metadata = { experience: "play", playDirection: "visual", missionId: "sf.counter4" };
  project.circuitDocuments[source] = { ...project.circuitDocuments[source]!, components: [{
    id: createComponentId(), typeId: "C-INPUT", position: { x: 40, y: 60 }, rotation: 0,
    properties: { label: "CLK" },
  }] };
  return { project, source };
}

describe("counter display continuation", () => {
  it("preserves the source, copies its content, and reuses the destination on retry", () => {
    const { project, source } = fixture();
    const before = structuredClone(project);
    const next = playCounterDisplayProject(project, source, "en");
    expect(project).toEqual(before);
    expect(next.project.circuitDocuments[source]).toEqual(before.circuitDocuments[source]);
    expect(next.project.circuitDocuments[next.circuitId]?.components).toHaveLength(2);
    expect(next.project.circuitDocuments[next.circuitId]?.components[0]).toEqual(before.circuitDocuments[source]?.components[0]);
    expect(playCounterDisplayProject(next.project, source, "en").circuitId).toBe(next.circuitId);
    for (const [circuitId, missionId] of [[source, "sf.counter4"], [next.circuitId, "sf.counter-display"]]) {
      expect(resolveWorkspaceLaunch({ metadata: next.project.metadata, circuitId: circuitId!,
        sessionMissionId: "sf.first-light", sessionSeed: "blank", sessionFreePlay: true,
      }).missionId).toBe(missionId);
    }
  });
  it("does not switch or save after a failed source flush", async () => {
    const { project, source } = fixture();
    const save = vi.fn(); const select = vi.fn();
    const launch = createPlayDirectionLauncher({ snapshot: () => project, circuitId: source,
      name: () => "Next", canMutate: () => true, passed: () => true, flush: async () => false,
      save, select, publish: vi.fn(),
    });
    await expect(launch.continueVisual("sf.counter4", "en")).rejects.toThrow("could not be saved");
    expect(save).not.toHaveBeenCalled(); expect(select).not.toHaveBeenCalled();
  });
  it("keeps a display the player already added without creating an ambiguous second Count", () => {
    const { project, source } = fixture();
    project.circuitDocuments[source] = { ...project.circuitDocuments[source]!, components: [
      ...project.circuitDocuments[source]!.components,
      { id: createComponentId(), typeId: "C-HEXDIG", position: { x: 200, y: 60 }, rotation: 0, properties: { label: "Count", custom: "mine" } },
    ] };
    const next = playCounterDisplayProject(project, source, "en");
    const displays = next.project.circuitDocuments[next.circuitId]!.components.filter((component) => component.typeId === "C-HEXDIG");
    expect(displays).toHaveLength(1);
    expect(displays[0]!.properties.custom).toBe("mine");
  });
});

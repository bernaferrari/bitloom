import { createEmptyProject } from "@signal-foundry/project-model";
import { describe, expect, it } from "vitest";
import { projectInExperience } from "./projectExperience";

describe("project experience handoff", () => {
  it("moves one exact artifact between Play and Studio without conversion", () => {
    const original = createEmptyProject({ name: "Counter" });
    const play = projectInExperience(original, "play", new Date("2026-09-03T19:00:00Z"));
    const studio = projectInExperience(play!, "studio", new Date("2026-09-03T19:01:00Z"));

    expect(play?.id).toBe(original.id);
    expect(play?.activeCircuitId).toBe(original.activeCircuitId);
    expect(play?.circuits).toBe(original.circuits);
    expect(play?.circuitDocuments).toBe(original.circuitDocuments);
    expect(play?.metadata.experience).toBe("play");
    expect(studio?.id).toBe(original.id);
    expect(studio?.circuits).toBe(original.circuits);
    expect(studio?.circuitDocuments).toBe(original.circuitDocuments);
    expect(studio?.metadata.experience).toBe("studio");
  });

  it("refuses to detach a Classroom artifact from its assignment", () => {
    const project = createEmptyProject({ name: "Assignment" });
    const classroom = {
      ...project,
      metadata: {
        ...project.metadata,
        experience: "classroom",
        assignmentId: "intro-inverter-v1",
      },
    };

    expect(projectInExperience(classroom, "play")).toBeNull();
    expect(projectInExperience(classroom, "studio")).toBeNull();
  });
});

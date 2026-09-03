import { describe, expect, it } from "vitest";
import { createEmptyProject } from "@signal-foundry/project-model";
import { decodeAssignmentArtifact, encodeAssignmentArtifact, INTRO_ASSIGNMENT, INTRO_ASSIGNMENT_ID, validateAssignmentArtifact, type AssignmentArtifact } from "./classroomAssignment";

const sample: AssignmentArtifact = {
  version: 1, id: INTRO_ASSIGNMENT_ID, title: "First light", starterProject: createEmptyProject({ name: "First light" }),
  allowedComponents: ["C-INPUT", "C-NOT", "C-OUTPUT"], simulator: { engine: "simulator-js", version: "2" },
  visibleTests: [{ id: "on", description: "Input reaches lamp", vectors: [{ inputs: { input: 1 }, outputs: { output: 0 } }] }],
  hiddenTestRefs: ["hidden:intro-inverter:1"], workload: { name: "steady", demand: 1 },
  submission: { requiredEvidence: ["project", "test-results"], maxAttempts: 3 }, rubric: [{ id: "truth", label: "Correct truth table", points: 10 }],
};

describe("classroom assignment artifact", () => {
  it("round-trips deterministically and rejects runtime mismatch", () => {
    const encoded = encodeAssignmentArtifact(sample);
    expect(encodeAssignmentArtifact(JSON.parse(encoded))).toBe(encoded);
    expect(decodeAssignmentArtifact(encoded, "3")).toMatchObject({ ok: false, issues: [expect.stringContaining("mismatch")] });
    expect(decodeAssignmentArtifact(encoded, "2").ok).toBe(true);
  });
  it("ships a usable seeded starter circuit", () => {
    expect(INTRO_ASSIGNMENT.starterProject.circuitDocuments[INTRO_ASSIGNMENT.starterProject.activeCircuitId!]?.components).toHaveLength(3);
    expect(validateAssignmentArtifact(INTRO_ASSIGNMENT).ok).toBe(true);
  });
  it("rejects malformed packages and never accepts hidden test payloads", () => {
    expect(validateAssignmentArtifact({ ...sample, hiddenTestRefs: [{ secret: true }] }).ok).toBe(false);
    expect(encodeAssignmentArtifact(sample)).not.toContain("secret");
  });
});

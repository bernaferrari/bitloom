import { beforeEach, describe, expect, it } from "vitest";
import {
  circuitAssessmentSkillId,
  clearCircuitAssessmentResult,
  createCircuitAssessmentProject,
  loadCircuitAssessmentResult,
  parseCircuitAssessmentResult,
  saveCircuitAssessmentResult,
} from "./learningAssessmentRoute";
import { loadProject } from "./projectStore";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("circuit assessment route", () => {
  it("creates a durable mission project without storing held-out rows in metadata", () => {
    const launch = createCircuitAssessmentProject("logic-and-v1");
    expect(launch?.href).toContain("assessment=logic-and-v1");
    const project = launch ? loadProject(launch.projectId) : null;
    expect(project?.metadata).toMatchObject({
      workspaceMode: "mission",
      missionId: "sf.and",
      learningAssessmentId: "logic-and-v1",
    });
    expect(JSON.stringify(project?.metadata)).not.toContain('"rows"');
    expect(sessionStorage.getItem(`cs:seed:${launch?.projectId}`)).toBe("and");
  });

  it("persists grading attempts for reload and clears only the active result on retry", () => {
    const first = saveCircuitAssessmentResult(
      "p1",
      "logic-inverter-v1",
      { ok: false, passed: 1, total: 2, missingInputs: [], missingOutputs: [], rows: [] },
      new Date("2026-08-29T12:00:00.000Z"),
      localStorage,
    );
    expect(first.attempts).toBe(1);
    const second = saveCircuitAssessmentResult(
      "p1",
      "logic-inverter-v1",
      { ok: true, passed: 2, total: 2, missingInputs: [], missingOutputs: [], rows: [] },
      new Date("2026-08-29T12:05:00.000Z"),
      localStorage,
    );
    expect(second).toMatchObject({ attempts: 2, ok: true });
    expect(loadCircuitAssessmentResult("p1", "logic-inverter-v1", localStorage)).toEqual(second);
    clearCircuitAssessmentResult("p1", "logic-inverter-v1", localStorage);
    expect(loadCircuitAssessmentResult("p1", "logic-inverter-v1", localStorage)).toBeNull();
  });

  it("rejects malformed state and maps bounded assessments to retrieval skills", () => {
    expect(parseCircuitAssessmentResult("not-json")).toBeNull();
    expect(circuitAssessmentSkillId("logic-and-v1")).toBe("boolean_algebra");
    expect(circuitAssessmentSkillId("state-register-v1")).toBe("sequential_timing");
    expect(createCircuitAssessmentProject("missing")).toBeNull();
  });
});

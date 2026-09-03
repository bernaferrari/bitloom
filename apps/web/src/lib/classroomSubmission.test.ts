import { createWireId } from "@signal-foundry/core";
import { describe, expect, it } from "vitest";
import { createClassroomProject, INTRO_ASSIGNMENT } from "./classroomAssignment";
import {
  classroomSubmissionState,
  runAssignmentTests,
  stateAfterTestRun,
  submitClassroomAssignment,
  withClassroomSubmissionState,
} from "./classroomSubmission";

function completedProject() {
  const project = createClassroomProject(INTRO_ASSIGNMENT);
  const circuitId = project.activeCircuitId!;
  const circuit = project.circuitDocuments[circuitId]!;
  const not = circuit.components.find((component) => component.typeId === "C-NOT")!;
  const output = circuit.components.find((component) => component.typeId === "C-OUTPUT")!;
  return {
    ...project,
    updatedAt: "2026-09-03T00:00:00.000Z",
    circuitDocuments: {
      ...project.circuitDocuments,
      [circuitId]: {
        ...circuit,
        wires: [
          ...circuit.wires,
          {
            id: createWireId(),
            points: [
              { x: not.position.x + 40, y: not.position.y + 14 },
              { x: output.position.x, y: output.position.y + 14 },
            ],
            start: { componentId: not.id, pinId: "y", role: "source" as const },
            end: { componentId: output.id, pinId: "a", role: "target" as const },
          },
        ],
      },
    },
  };
}

describe("classroom assignment submission", () => {
  it("runs the visible vectors against the saved project, not a practice bank", () => {
    const project = completedProject();
    const run = runAssignmentTests(INTRO_ASSIGNMENT, project, new Date("2026-09-03T01:00:00.000Z"));
    expect(run).toMatchObject({ ok: true, passed: 1, total: 1 });
    expect(run.tests[0]).toMatchObject({ testId: "on", ok: true });
    expect(run.tests[0]?.vectors[0]?.actual).toEqual({ output: "0" });
  });

  it.each([
    ["simulator-wasm", "2"],
    ["simulator-js", "1"],
  ] as const)("rejects unsupported simulator profile %s@%s instead of silently using JsEngine", (engine, version) => {
    const project = completedProject();
    const artifact = { ...INTRO_ASSIGNMENT, simulator: { engine, version } };

    const run = runAssignmentTests(artifact, project);

    expect(run).toMatchObject({ ok: false, passed: 0, total: 0 });
    expect(run.error).toContain(`received ${engine}@${version}`);
    expect(run.error).toContain("expected simulator-js@2");
  });

  it("persists the run in project metadata and submits only fresh passing evidence", () => {
    const project = completedProject();
    const initial = classroomSubmissionState(project, INTRO_ASSIGNMENT.id, null);
    const run = runAssignmentTests(INTRO_ASSIGNMENT, project);
    const tested = stateAfterTestRun(INTRO_ASSIGNMENT, project, initial, run);
    const saved = withClassroomSubmissionState(project, tested);
    expect(classroomSubmissionState(saved, INTRO_ASSIGNMENT.id, null).lastRun?.ok).toBe(true);
    const decision = submitClassroomAssignment(INTRO_ASSIGNMENT, saved, tested);
    expect(decision).toMatchObject({ ok: true, state: { status: "submitted", attempts: 1 } });

    const edited = { ...saved, updatedAt: "2026-09-03T02:00:00.000Z" };
    expect(submitClassroomAssignment(INTRO_ASSIGNMENT, edited, tested).ok).toBe(false);
    expect(
      submitClassroomAssignment(INTRO_ASSIGNMENT, saved, { ...tested, attempts: 3 }).issues,
    ).toEqual(["No submission attempts remain"]);
  });

  it("rejects parts outside the assignment without exposing hidden tests", () => {
    const project = completedProject();
    const circuitId = project.activeCircuitId!;
    const circuit = project.circuitDocuments[circuitId]!;
    const invalid = {
      ...project,
      circuitDocuments: {
        ...project.circuitDocuments,
        [circuitId]: {
          ...circuit,
          components: [...circuit.components, { ...circuit.components[0]!, id: createWireId() as never, typeId: "C-AND" }],
        },
      },
    };
    const run = runAssignmentTests(INTRO_ASSIGNMENT, invalid);
    expect(run.ok).toBe(false);
    expect(run.error).toMatch(/outside/);
    expect(JSON.stringify(run)).not.toContain("hidden:intro-inverter:1");
  });

  it("rejects testing and submission for a different assignment project", () => {
    const project = completedProject();
    const wrongAssignment = {
      ...project,
      metadata: { ...project.metadata, assignmentId: "other-assignment" },
    };
    const run = runAssignmentTests(INTRO_ASSIGNMENT, wrongAssignment);
    expect(run).toMatchObject({ ok: false, total: 0 });
    expect(run.error).toContain("belong to this assignment");

    const state = classroomSubmissionState(project, INTRO_ASSIGNMENT.id, null);
    const decision = submitClassroomAssignment(INTRO_ASSIGNMENT, wrongAssignment, {
      ...state,
      status: "submitted",
    });
    expect(decision.ok).toBe(false);
    expect(decision.issues).toContain("Project does not belong to this assignment");
  });
});

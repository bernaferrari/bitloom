import { createCircuitId, createComponentId, createWireId } from "@signal-foundry/core";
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
  it("runs the visible vectors against the saved project, not a practice bank", async () => {
    const project = completedProject();
    const run = await runAssignmentTests(
      INTRO_ASSIGNMENT,
      project,
      new Date("2026-09-03T01:00:00.000Z"),
    );
    expect(run).toMatchObject({ ok: true, passed: 1, total: 1 });
    expect(run).toMatchObject({
      simulator: { engine: "simulator-js", version: "2" },
      backend: "js",
    });
    expect(run.tests[0]).toMatchObject({ testId: "on", ok: true });
    expect(run.tests[0]?.vectors[0]?.actual).toEqual({ output: "0" });
  });

  it.each([
    ["simulator-js", "1"],
    ["simulator-wasm", "1"],
  ] as const)("rejects unsupported simulator profile %s@%s", async (engine, version) => {
    const project = completedProject();
    const artifact = { ...INTRO_ASSIGNMENT, simulator: { engine, version } };

    const run = await runAssignmentTests(artifact, project);

    expect(run).toMatchObject({ ok: false, passed: 0, total: 0 });
    expect(run.error).toContain(`received ${engine}@${version}`);
    expect(run.error).toContain("simulator-js@2 or simulator-wasm@2");
  });

  it("runs a WASM assignment on the requested backend instead of silently using JS", async () => {
    const project = completedProject();
    const artifact = {
      ...INTRO_ASSIGNMENT,
      simulator: { engine: "simulator-wasm", version: "2" } as const,
    };

    const run = await runAssignmentTests(artifact, project);

    expect(run).toMatchObject({ ok: true, backend: "wasm" });
  });

  it("persists the run in project metadata and submits only fresh passing evidence", async () => {
    const project = completedProject();
    const initial = classroomSubmissionState(project, INTRO_ASSIGNMENT.id, null);
    const run = await runAssignmentTests(INTRO_ASSIGNMENT, project);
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

  it("rejects parts outside the assignment without exposing hidden tests", async () => {
    const project = completedProject();
    const circuitId = project.activeCircuitId!;
    const circuit = project.circuitDocuments[circuitId]!;
    const invalid = {
      ...project,
      circuitDocuments: {
        ...project.circuitDocuments,
        [circuitId]: {
          ...circuit,
          components: [
            ...circuit.components,
            { ...circuit.components[0]!, id: createWireId() as never, typeId: "C-AND" },
          ],
        },
      },
    };
    const run = await runAssignmentTests(INTRO_ASSIGNMENT, invalid);
    expect(run.ok).toBe(false);
    expect(run.error).toMatch(/outside/);
    expect(JSON.stringify(run)).not.toContain("hidden:intro-inverter:1");
  });

  it("rejects testing and submission for a different assignment project", async () => {
    const project = completedProject();
    const wrongAssignment = {
      ...project,
      metadata: { ...project.metadata, assignmentId: "other-assignment" },
    };
    const run = await runAssignmentTests(INTRO_ASSIGNMENT, wrongAssignment);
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

  it("executes the saved C-CODE source through the Studio project snapshot seam", async () => {
    const project = createClassroomProject(INTRO_ASSIGNMENT);
    const circuitId = project.activeCircuitId!;
    const input = createComponentId();
    const code = createComponentId();
    const output = createComponentId();
    const circuit = {
      id: circuitId,
      name: "Code inverter",
      components: [
        {
          id: input,
          typeId: "C-INPUT",
          position: { x: 0, y: 0 },
          rotation: 0 as const,
          properties: { label: "A" },
        },
        {
          id: code,
          typeId: "C-CODE",
          position: { x: 100, y: 0 },
          rotation: 0 as const,
          properties: { code: "def invert(a) -> (y):\n  y = not a\n" },
        },
        {
          id: output,
          typeId: "C-OUTPUT",
          position: { x: 240, y: 0 },
          rotation: 0 as const,
          properties: { label: "Y" },
        },
      ],
      wires: [
        {
          id: createWireId(),
          points: [
            { x: 28, y: 14 },
            { x: 100, y: 14 },
          ],
          start: { componentId: input, pinId: "y", role: "source" as const },
          end: { componentId: code, pinId: "a", role: "target" as const },
        },
        {
          id: createWireId(),
          points: [
            { x: 180, y: 14 },
            { x: 240, y: 14 },
          ],
          start: { componentId: code, pinId: "y", role: "source" as const },
          end: { componentId: output, pinId: "a", role: "target" as const },
        },
      ],
    };
    const saved = {
      ...project,
      circuitDocuments: { [circuitId]: circuit },
      circuits: [{ id: circuitId, name: circuit.name }],
    };
    const artifact = {
      ...INTRO_ASSIGNMENT,
      allowedComponents: ["C-INPUT", "C-CODE", "C-OUTPUT"],
      visibleTests: [
        {
          id: "code",
          description: "saved source",
          vectors: [{ inputs: { A: 1 }, outputs: { Y: 0 } }],
        },
      ],
    };

    const run = await runAssignmentTests(artifact, saved);

    expect(run.tests[0]?.vectors[0]?.actual).toEqual({ Y: "0" });
    expect(run).toMatchObject({ ok: true, passed: 1, total: 1 });
  });

  it("elaborates a referenced saved circuit instead of flattening away refCircuitId", async () => {
    const project = createClassroomProject(INTRO_ASSIGNMENT);
    const parentId = project.activeCircuitId!;
    const childId = createCircuitId();
    const parentInput = createComponentId();
    const childInstance = createComponentId();
    const parentOutput = createComponentId();
    const childInput = createComponentId();
    const childNot = createComponentId();
    const childOutput = createComponentId();
    const child = {
      id: childId,
      name: "Inverter chip",
      components: [
        {
          id: childInput,
          typeId: "C-INPUT",
          position: { x: 0, y: 0 },
          rotation: 0 as const,
          properties: { label: "A" },
        },
        {
          id: childNot,
          typeId: "C-NOT",
          position: { x: 80, y: 0 },
          rotation: 0 as const,
          properties: {},
        },
        {
          id: childOutput,
          typeId: "C-OUTPUT",
          position: { x: 160, y: 0 },
          rotation: 0 as const,
          properties: { label: "Y" },
        },
      ],
      wires: [
        {
          id: createWireId(),
          points: [
            { x: 28, y: 14 },
            { x: 80, y: 14 },
          ],
          start: { componentId: childInput, pinId: "y", role: "source" as const },
          end: { componentId: childNot, pinId: "a", role: "target" as const },
        },
        {
          id: createWireId(),
          points: [
            { x: 120, y: 14 },
            { x: 160, y: 14 },
          ],
          start: { componentId: childNot, pinId: "y", role: "source" as const },
          end: { componentId: childOutput, pinId: "a", role: "target" as const },
        },
      ],
    };
    const parent = {
      id: parentId,
      name: "Parent",
      components: [
        {
          id: parentInput,
          typeId: "C-INPUT",
          position: { x: 0, y: 0 },
          rotation: 0 as const,
          properties: { label: "A" },
        },
        {
          id: childInstance,
          typeId: "C-SUBCIRCUIT",
          position: { x: 100, y: 0 },
          rotation: 0 as const,
          properties: { refCircuitId: childId, variant: "default" },
        },
        {
          id: parentOutput,
          typeId: "C-OUTPUT",
          position: { x: 280, y: 0 },
          rotation: 0 as const,
          properties: { label: "Y" },
        },
      ],
      wires: [
        {
          id: createWireId(),
          points: [
            { x: 28, y: 14 },
            { x: 100, y: 20 },
          ],
          start: { componentId: parentInput, pinId: "y", role: "source" as const },
          end: { componentId: childInstance, pinId: "a", role: "target" as const },
        },
        {
          id: createWireId(),
          points: [
            { x: 220, y: 20 },
            { x: 280, y: 14 },
          ],
          start: { componentId: childInstance, pinId: "y", role: "source" as const },
          end: { componentId: parentOutput, pinId: "a", role: "target" as const },
        },
      ],
    };
    const saved = {
      ...project,
      circuits: [
        { id: parentId, name: parent.name },
        { id: childId, name: child.name },
      ],
      circuitDocuments: { [parentId]: parent, [childId]: child },
    };
    const artifact = {
      ...INTRO_ASSIGNMENT,
      allowedComponents: ["C-INPUT", "C-NOT", "C-OUTPUT", "C-SUBCIRCUIT"],
      visibleTests: [
        {
          id: "hierarchy",
          description: "saved child",
          vectors: [{ inputs: { A: 1 }, outputs: { Y: 0 } }],
        },
      ],
    };

    const run = await runAssignmentTests(artifact, saved);

    expect(run).toMatchObject({ ok: true, passed: 1, total: 1 });
    expect(run.tests[0]?.vectors[0]?.actual).toEqual({ Y: "0" });
  });
});

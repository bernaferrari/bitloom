import type { Logic, Netlist } from "@signal-foundry/simulator-js";
import { tryLoadWasm } from "@signal-foundry/simulator-wasm";
import { validateProject, type ProjectDocument } from "@signal-foundry/project-model";
import { StudioSimulationController } from "../editor/simulation/controller";
import {
  buildScalarCircuitNetlist,
  simulationSnapshotFromProject,
  unsupportedScalarComponent,
  type ProjectSimulationSnapshot,
} from "../editor/simulation/projectSimulation";
import {
  validateAssignmentProjectIdentity,
  type AssignmentArtifact,
  type AssignmentTest,
} from "./classroomAssignment";

export const CLASSROOM_SUBMISSION_VERSION = 1 as const;
export const CLASSROOM_SUBMISSION_META_KEY = "classroomSubmission.v1";
const STORAGE_PREFIX = "classroom.submission.v1";
const CLASSROOM_SIMULATOR_VERSION = "2";

type EvidenceKind = "project" | "test-results" | "explanation";

export type AssignmentVectorResult = Readonly<{
  inputs: Readonly<Record<string, number>>;
  expected: Readonly<Record<string, number>>;
  actual: Readonly<Record<string, Logic>>;
  ok: boolean;
}>;

export type AssignmentTestResult = Readonly<{
  testId: string;
  passed: number;
  total: number;
  ok: boolean;
  vectors: readonly AssignmentVectorResult[];
}>;

export type AssignmentTestRun = Readonly<{
  projectUpdatedAt: string;
  at: string;
  passed: number;
  total: number;
  ok: boolean;
  error?: string;
  simulator: AssignmentArtifact["simulator"];
  backend?: "js" | "wasm";
  tests: readonly AssignmentTestResult[];
}>;

export type ClassroomSubmissionState = Readonly<{
  version: typeof CLASSROOM_SUBMISSION_VERSION;
  assignmentId: string;
  projectId: string;
  attempts: number;
  status: "draft" | "tested" | "submitted";
  lastRun: AssignmentTestRun | null;
  explanation: string;
  submittedAt?: string;
}>;

export type SubmissionDecision = Readonly<{
  state: ClassroomSubmissionState;
  ok: boolean;
  issues: readonly string[];
}>;

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function storageOrNull(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function storageKey(projectId: string, assignmentId: string): string {
  return `${STORAGE_PREFIX}:${projectId}:${assignmentId}`;
}

function blankState(projectId: string, assignmentId: string): ClassroomSubmissionState {
  return {
    version: CLASSROOM_SUBMISSION_VERSION,
    assignmentId,
    projectId,
    attempts: 0,
    status: "draft",
    lastRun: null,
    explanation: "",
  };
}

function parseState(
  raw: string | null,
  projectId: string,
  assignmentId: string,
): ClassroomSubmissionState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ClassroomSubmissionState>;
    const attempts = value.attempts;
    if (
      value.version !== CLASSROOM_SUBMISSION_VERSION ||
      value.projectId !== projectId ||
      value.assignmentId !== assignmentId ||
      typeof attempts !== "number" ||
      !Number.isSafeInteger(attempts) ||
      attempts < 0 ||
      !["draft", "tested", "submitted"].includes(value.status ?? "") ||
      typeof value.explanation !== "string" ||
      (value.submittedAt !== undefined && typeof value.submittedAt !== "string")
    )
      return null;
    return {
      version: CLASSROOM_SUBMISSION_VERSION,
      projectId,
      assignmentId,
      attempts,
      status: value.status as ClassroomSubmissionState["status"],
      lastRun:
        value.lastRun && typeof value.lastRun === "object"
          ? (value.lastRun as AssignmentTestRun)
          : null,
      explanation: value.explanation,
      ...(value.submittedAt ? { submittedAt: value.submittedAt } : {}),
    };
  } catch {
    return null;
  }
}

export function classroomSubmissionState(
  project: ProjectDocument,
  assignmentId: string,
  storage?: StorageLike | null,
): ClassroomSubmissionState {
  const fromProject = parseState(
    project.metadata[CLASSROOM_SUBMISSION_META_KEY] ?? null,
    project.id,
    assignmentId,
  );
  if (fromProject) return fromProject;
  const target = storageOrNull(storage);
  try {
    const fromStorage = parseState(
      target?.getItem(storageKey(project.id, assignmentId)) ?? null,
      project.id,
      assignmentId,
    );
    return fromStorage ?? blankState(project.id, assignmentId);
  } catch {
    return blankState(project.id, assignmentId);
  }
}

/** Store the state in the same artifact document that the editor persists. */
export function withClassroomSubmissionState(
  project: ProjectDocument,
  state: ClassroomSubmissionState,
): ProjectDocument {
  return {
    ...project,
    metadata: { ...project.metadata, [CLASSROOM_SUBMISSION_META_KEY]: JSON.stringify(state) },
  };
}

export function persistClassroomSubmissionState(
  project: ProjectDocument,
  state: ClassroomSubmissionState,
  storage?: StorageLike | null,
): ProjectDocument {
  const next = withClassroomSubmissionState(project, state);
  try {
    storageOrNull(storage)?.setItem(
      storageKey(project.id, state.assignmentId),
      JSON.stringify(state),
    );
  } catch {
    // The project metadata is the durable source of truth when storage is unavailable.
  }
  return next;
}

function normalized(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function gateAliases(
  component: Readonly<{ id: string; typeId: string; label?: string }>,
  index: number,
  kind: "input" | "output",
): string[] {
  const label = component.label ?? "";
  const prefix = kind === "input" ? "input" : "output";
  const short = kind === "input" ? "in" : "out";
  return [
    normalized(component.id),
    normalized(label),
    prefix,
    `${prefix}${index + 1}`,
    short,
    `${short}${index + 1}`,
    index === 0 ? (kind === "input" ? "a" : "y") : "",
  ];
}

function resolveGate(
  gates: readonly { id: string; kind: string; output: string }[],
  components: readonly Readonly<{ id: string; typeId: string; label?: string }>[],
  key: string,
  kind: "input" | "output",
): { id: string; output: string } | null {
  const candidates = gates.filter((gate) => gate.kind === (kind === "input" ? "INPUT" : "OUTPUT"));
  const target = normalized(key);
  for (let index = 0; index < candidates.length; index++) {
    const gate = candidates[index]!;
    const component = components.find((item) => item.id === gate.id);
    if (gateAliases(component ?? { id: gate.id, typeId: "" }, index, kind).includes(target))
      return gate;
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function invalidRun(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  at: string,
  message: string,
): AssignmentTestRun {
  return {
    projectUpdatedAt: project.updatedAt,
    at,
    passed: 0,
    total: 0,
    ok: false,
    error: message,
    simulator: artifact.simulator,
    tests: [{ testId: "project", passed: 0, total: 0, ok: false, vectors: [] }],
  };
}

export async function runAssignmentTests(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  now = new Date(),
): Promise<AssignmentTestRun> {
  const at = now.toISOString();
  if (!validateAssignmentProjectIdentity(project, artifact).ok) {
    return invalidRun(artifact, project, at, "Project does not belong to this assignment");
  }
  const simulator = artifact.simulator;
  if (
    !simulator ||
    !["simulator-js", "simulator-wasm"].includes(simulator.engine) ||
    simulator.version !== CLASSROOM_SIMULATOR_VERSION
  ) {
    const received =
      simulator && typeof simulator === "object"
        ? `${String(simulator.engine)}@${String(simulator.version)}`
        : "missing";
    return invalidRun(
      artifact,
      project,
      at,
      `Unsupported classroom simulator profile: expected simulator-js@${CLASSROOM_SIMULATOR_VERSION} or simulator-wasm@${CLASSROOM_SIMULATOR_VERSION}, received ${received}`,
    );
  }
  if (simulator.engine === "simulator-wasm") {
    const wasm = await tryLoadWasm();
    if (!wasm.available)
      return invalidRun(
        artifact,
        project,
        at,
        `Requested classroom simulator is unavailable: ${wasm.reason ?? "WASM initialization failed"}`,
      );
  }
  const projectCheck = validateProject(project);
  const snapshot = simulationSnapshotFromProject(project);
  if (!projectCheck.ok || !snapshot)
    return invalidRun(artifact, project, at, "Project has no valid circuit");
  const disallowed = snapshot.components.some(
    (component) => !artifact.allowedComponents.includes(component.typeId),
  );
  if (disallowed)
    return invalidRun(artifact, project, at, "Project contains a part outside the assignment");
  const unsupported = unsupportedScalarComponent(snapshot.components, snapshot.circuitLibrary);
  if (unsupported)
    return invalidRun(artifact, project, at, `Project contains unsupported part ${unsupported}`);
  const netlist = buildScalarCircuitNetlist(snapshot);
  let results: AssignmentTestResult[];
  try {
    results = [];
    for (const test of artifact.visibleTests) {
      results.push(await runTest(test, netlist, snapshot, simulator.engine));
    }
  } catch (error) {
    return invalidRun(
      artifact,
      project,
      at,
      error instanceof Error ? error.message : "Classroom simulation failed",
    );
  }
  const passed = results.reduce((sum, result) => sum + result.passed, 0);
  const total = results.reduce((sum, result) => sum + result.total, 0);
  return {
    projectUpdatedAt: project.updatedAt,
    at,
    passed,
    total,
    ok: total > 0 && passed === total,
    simulator,
    backend: simulator.engine === "simulator-wasm" ? "wasm" : "js",
    tests: results,
  };
}

async function runTest(
  test: AssignmentTest,
  netlist: Netlist,
  snapshot: ProjectSimulationSnapshot,
  engine: AssignmentArtifact["simulator"]["engine"],
): Promise<AssignmentTestResult> {
  const inputGates = netlist.gates.filter((gate) => gate.kind === "INPUT");
  const outputGates = netlist.gates.filter((gate) => gate.kind === "OUTPUT");
  const vectors: AssignmentVectorResult[] = [];
  for (let index = 0; index < test.vectors.length; index++) {
    const vector = test.vectors[index]!;
    const inputDrives: Record<string, Logic> = {};
    for (const [key, value] of Object.entries(vector.inputs)) {
      const gate = resolveGate(inputGates, snapshot.components, key, "input");
      if (gate) inputDrives[gate.id] = value ? "1" : "0";
    }
    const controller = new StudioSimulationController();
    let execution: Awaited<ReturnType<StudioSimulationController["run"]>>;
    try {
      execution = await controller.run({
        components: snapshot.components,
        wires: snapshot.wires,
        junctions: snapshot.junctions,
        circuitLibrary: snapshot.circuitLibrary,
        buildNetlist: () => netlist,
        packedInputValueFor: () => ({ width: 1, bits: ["0"] }),
        inputDrives,
        clockPhase: "0",
        revision: index,
        timed: false,
        backend: engine === "simulator-wasm" ? "wasm" : "js",
        componentName: (component) => component.label || component.typeId,
        pinName: (_component, pin) => pin,
        breakpoints: [],
        prepareWaveSession: () => ({ previousBreakValues: {}, previousWaveTime: 0 }),
        isCurrent: () => true,
      });
    } finally {
      controller.dispose();
    }
    if (!execution) throw new Error("Classroom simulation produced no result");
    if (execution.kind !== "scalar")
      throw new Error("Classroom scalar vectors cannot evaluate a packed circuit");
    const actualBackend = execution.session.diagnostic().backend;
    const expectedBackend = engine === "simulator-wasm" ? "wasm" : "js";
    if (actualBackend !== expectedBackend)
      throw new Error(`Requested ${expectedBackend} simulator ran on ${actualBackend}`);
    const actual: Record<string, Logic> = {};
    for (const key of Object.keys(vector.outputs)) {
      const gate = resolveGate(outputGates, snapshot.components, key, "output");
      actual[key] = gate ? (execution.result.values[gate.output] ?? "X") : "X";
    }
    const ok = Object.entries(vector.outputs).every(
      ([key, expected]) => actual[key] === (expected ? "1" : "0"),
    );
    vectors.push({ inputs: vector.inputs, expected: vector.outputs, actual, ok });
  }
  const passed = vectors.filter((vector) => vector.ok).length;
  return { testId: test.id, passed, total: vectors.length, ok: passed === vectors.length, vectors };
}

function requiredEvidence(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  state: ClassroomSubmissionState,
): { evidence: Record<EvidenceKind, boolean>; issues: string[] } {
  const evidence: Record<EvidenceKind, boolean> = {
    project:
      validateAssignmentProjectIdentity(project, artifact).ok &&
      validateProject(project).ok &&
      state.projectId === project.id,
    "test-results":
      validateAssignmentProjectIdentity(project, artifact).ok &&
      !!state.lastRun?.ok &&
      state.lastRun.projectUpdatedAt === project.updatedAt,
    explanation: state.explanation.trim().length > 0,
  };
  const issues = artifact.submission.requiredEvidence
    .filter((kind) => !evidence[kind])
    .map((kind) => `${kind} evidence is missing`);
  return { evidence, issues };
}

export function submitClassroomAssignment(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  state: ClassroomSubmissionState,
  explanation = state.explanation,
  now = new Date(),
): SubmissionDecision {
  const next = { ...state, explanation: explanation.trim() };
  if (!validateAssignmentProjectIdentity(project, artifact).ok) {
    return { state: next, ok: false, issues: ["Project does not belong to this assignment"] };
  }
  if (state.status === "submitted") return { state, ok: true, issues: [] };
  if (state.attempts >= artifact.submission.maxAttempts)
    return { state: next, ok: false, issues: ["No submission attempts remain"] };
  const evidence = requiredEvidence(artifact, project, next);
  if (evidence.issues.length) return { state: next, ok: false, issues: evidence.issues };
  return {
    state: {
      ...next,
      attempts: state.attempts + 1,
      status: "submitted",
      submittedAt: now.toISOString(),
    },
    ok: true,
    issues: [],
  };
}

export function stateAfterTestRun(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  previous: ClassroomSubmissionState,
  run: AssignmentTestRun,
): ClassroomSubmissionState {
  return {
    ...previous,
    assignmentId: artifact.id,
    projectId: project.id,
    status: run.ok ? "tested" : previous.status === "submitted" ? "submitted" : "draft",
    lastRun: run,
  };
}

export function requiredEvidenceFor(
  artifact: AssignmentArtifact,
  project: ProjectDocument,
  state: ClassroomSubmissionState,
): Readonly<Record<EvidenceKind, boolean>> {
  return requiredEvidence(artifact, project, state).evidence;
}

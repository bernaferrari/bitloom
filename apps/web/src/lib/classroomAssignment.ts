import {
  createEmptyProject,
  validateProject,
  type ProjectDocument,
} from "@signal-foundry/project-model";
import { createComponentId, createProjectId, createWireId } from "@signal-foundry/core";
import {
  CLASSROOM_ALLOWED_COMPONENTS_META_KEY,
  encodeClassroomAllowedComponents,
} from "./experience";

export const CLASSROOM_ASSIGNMENT_VERSION = 1 as const;

export type AssignmentTest = Readonly<{
  id: string;
  description: string;
  vectors: readonly Readonly<{
    inputs: Readonly<Record<string, number>>;
    outputs: Readonly<Record<string, number>>;
  }>[];
}>;

export type AssignmentArtifact = Readonly<{
  version: typeof CLASSROOM_ASSIGNMENT_VERSION;
  id: string;
  title: string;
  starterProject: ProjectDocument;
  allowedComponents: readonly string[];
  simulator: Readonly<{ engine: "simulator-js" | "simulator-wasm"; version: string }>;
  visibleTests: readonly AssignmentTest[];
  hiddenTestRefs: readonly string[];
  workload?: Readonly<{ name: string; demand: number }>;
  submission: Readonly<{
    requiredEvidence: readonly ("project" | "test-results" | "explanation")[];
    maxAttempts: number;
  }>;
  rubric: readonly Readonly<{ id: string; label: string; points: number }>[];
}>;

export type AssignmentProjectIdentityValidation = Readonly<
  | { ok: true }
  | { ok: false; reason: "missing" | "experience" | "assignment" }
>;

/**
 * Validate the project identity before any Classroom assignment operation.
 * This intentionally fails closed: a project must explicitly opt into the
 * Classroom experience and name the exact assignment it belongs to.
 */
export function validateAssignmentProjectIdentity(
  project: ProjectDocument | null | undefined,
  artifact: Pick<AssignmentArtifact, "id">,
): AssignmentProjectIdentityValidation {
  if (!project) return { ok: false, reason: "missing" };
  const metadata = project.metadata;
  if (!metadata || typeof metadata !== "object" || metadata.experience !== "classroom") {
    return { ok: false, reason: "experience" };
  }
  if (metadata.assignmentId !== artifact.id) return { ok: false, reason: "assignment" };
  return { ok: true };
}

export type AssignmentValidation = Readonly<
  { ok: true; value: AssignmentArtifact } | { ok: false; issues: readonly string[] }
>;

function issue(path: string, message: string): string {
  return `${path}: ${message}`;
}

export function validateAssignmentArtifact(
  input: unknown,
  simulatorVersion?: string,
): AssignmentValidation {
  const a = input as Partial<AssignmentArtifact> | null;
  const issues: string[] = [];
  if (!a || typeof a !== "object") return { ok: false, issues: ["artifact: expected object"] };
  if (a.version !== CLASSROOM_ASSIGNMENT_VERSION)
    issues.push(issue("version", "unsupported assignment version"));
  for (const key of ["id", "title"] as const)
    if (typeof a[key] !== "string" || !a[key]!.trim())
      issues.push(issue(key, "required non-empty string"));
  const starterProjectCheck = a.starterProject ? validateProject(a.starterProject) : null;
  if (!starterProjectCheck?.ok)
    issues.push(issue("starterProject", "invalid project document"));
  const allowedComponentsValid =
    Array.isArray(a.allowedComponents) &&
    a.allowedComponents.length > 0 &&
    a.allowedComponents.every((x) => typeof x === "string" && !!x.trim()) &&
    new Set(a.allowedComponents).size === a.allowedComponents.length;
  if (!allowedComponentsValid)
    issues.push(issue("allowedComponents", "must contain unique, non-blank component type ids"));
  if (starterProjectCheck?.ok && allowedComponentsValid) {
    const allowed = new Set(a.allowedComponents);
    const disallowed = new Set(
      Object.values(starterProjectCheck.value.circuitDocuments)
        .flatMap((circuit) => circuit.components.map((component) => component.typeId))
        .filter((typeId) => !allowed.has(typeId)),
    );
    if (disallowed.size > 0)
      issues.push(
        issue(
          "starterProject",
          `component type${disallowed.size === 1 ? "" : "s"} ${[...disallowed].join(", ")} is not allowed`,
        ),
      );
  }
  if (
    !a.simulator ||
    !["simulator-js", "simulator-wasm"].includes(a.simulator.engine) ||
    typeof a.simulator.version !== "string" ||
    !a.simulator.version
  )
    issues.push(issue("simulator", "invalid engine/version profile"));
  else if (simulatorVersion && a.simulator.version !== simulatorVersion)
    issues.push(
      issue(
        "simulator.version",
        `mismatch: assignment requires ${a.simulator.version}, runtime is ${simulatorVersion}`,
      ),
    );
  if (
    !Array.isArray(a.visibleTests) ||
    a.visibleTests.some(
      (x) =>
        !x ||
        typeof x.id !== "string" ||
        !x.id.trim() ||
        !Array.isArray(x.vectors) ||
        x.vectors.some(
          (v: any) =>
            !v ||
            !v.inputs ||
            !v.outputs ||
            Object.values(v.inputs).some((n) => !Number.isFinite(n) || (n !== 0 && n !== 1)) ||
            Object.values(v.outputs).some((n) => !Number.isFinite(n) || (n !== 0 && n !== 1)),
        ),
    ) ||
    (Array.isArray(a.visibleTests) &&
      new Set(a.visibleTests.map((x) => x?.id)).size !== a.visibleTests.length)
  )
    issues.push(
      issue("visibleTests", "must contain unique ids and finite 0/1 input/output vectors"),
    );
  if (
    !Array.isArray(a.hiddenTestRefs) ||
    a.hiddenTestRefs.some(
      (x) => typeof x !== "string" || !/^[A-Za-z0-9][A-Za-z0-9:_-]*$/.test(x),
    ) ||
    (Array.isArray(a.hiddenTestRefs) && new Set(a.hiddenTestRefs).size !== a.hiddenTestRefs.length)
  )
    issues.push(issue("hiddenTestRefs", "must contain unique opaque identifiers"));
  if (
    a.workload &&
    (typeof a.workload.name !== "string" ||
      typeof a.workload.demand !== "number" ||
      !Number.isFinite(a.workload.demand) ||
      a.workload.demand < 0)
  )
    issues.push(issue("workload", "invalid optional workload"));
  if (
    !a.submission ||
    !Array.isArray(a.submission.requiredEvidence) ||
    a.submission.requiredEvidence.some(
      (x) => !["project", "test-results", "explanation"].includes(x),
    ) ||
    new Set(a.submission.requiredEvidence).size !== a.submission.requiredEvidence.length ||
    typeof a.submission.maxAttempts !== "number" ||
    !Number.isInteger(a.submission.maxAttempts) ||
    a.submission.maxAttempts < 1
  )
    issues.push(issue("submission", "invalid unique required evidence or attempt limit"));
  if (
    !Array.isArray(a.rubric) ||
    a.rubric.length === 0 ||
    a.rubric.some(
      (x) =>
        !x ||
        typeof x.id !== "string" ||
        !x.id.trim() ||
        typeof x.label !== "string" ||
        !x.label.trim() ||
        typeof x.points !== "number" ||
        !Number.isFinite(x.points) ||
        x.points < 0,
    ) ||
    (Array.isArray(a.rubric) && new Set(a.rubric.map((x) => x?.id)).size !== a.rubric.length)
  )
    issues.push(issue("rubric", "must contain unique, finite, non-negative scored criteria"));
  return issues.length ? { ok: false, issues } : { ok: true, value: a as AssignmentArtifact };
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, canonical(v)]),
    );
  return value;
}

export function encodeAssignmentArtifact(artifact: AssignmentArtifact): string {
  const result = validateAssignmentArtifact(artifact);
  if (!result.ok) throw new Error(`Invalid assignment: ${result.issues.join("; ")}`);
  return JSON.stringify(canonical(result.value));
}

export function decodeAssignmentArtifact(
  encoded: string,
  simulatorVersion?: string,
): AssignmentValidation {
  try {
    return validateAssignmentArtifact(JSON.parse(encoded), simulatorVersion);
  } catch {
    return { ok: false, issues: ["artifact: invalid JSON"] };
  }
}

/** Open an assignment as the same canonical project used by every experience. */
export function createClassroomProject(artifact: AssignmentArtifact): ProjectDocument {
  const result = validateAssignmentArtifact(artifact);
  if (!result.ok) throw new Error(`Invalid assignment: ${result.issues.join("; ")}`);
  return {
    ...result.value.starterProject,
    id: createProjectId(),
    metadata: {
      ...result.value.starterProject.metadata,
      experience: "classroom",
      assignmentId: result.value.id,
      [CLASSROOM_ALLOWED_COMPONENTS_META_KEY]: encodeClassroomAllowedComponents(
        result.value.allowedComponents,
      ),
    },
  };
}

export const INTRO_ASSIGNMENT_ID = "intro-inverter-v1";

function introStarterProject(): ProjectDocument {
  const project = createEmptyProject({ name: "First light", defaultCircuitName: "First light" });
  const circuitId = project.activeCircuitId!;
  const input = createComponentId(),
    not = createComponentId(),
    output = createComponentId(),
    wire = createWireId();
  const circuit = {
    id: circuitId,
    name: "First light",
    components: [
      {
        id: input,
        typeId: "C-INPUT",
        position: { x: 120, y: 180 },
        rotation: 0 as const,
        properties: { label: "IN" },
      },
      {
        id: not,
        typeId: "C-NOT",
        position: { x: 360, y: 180 },
        rotation: 0 as const,
        properties: {},
      },
      {
        id: output,
        typeId: "C-OUTPUT",
        position: { x: 600, y: 180 },
        rotation: 0 as const,
        properties: { label: "LAMP" },
      },
    ],
    wires: [
      {
        id: wire,
        points: [
          { x: 148, y: 194 },
          { x: 360, y: 194 },
        ],
        start: { componentId: input, pinId: "y", role: "source" as const },
        end: { componentId: not, pinId: "a", role: "target" as const },
      },
    ],
  };
  return {
    ...project,
    circuits: [{ id: circuitId, name: "First light" }],
    circuitDocuments: { [circuitId]: circuit },
  };
}

/** Local sample used by the Classroom route; hosted roster/LMS data is deliberately absent. */
export const INTRO_ASSIGNMENT: AssignmentArtifact = {
  version: 1,
  id: INTRO_ASSIGNMENT_ID,
  title: "First light",
  starterProject: introStarterProject(),
  allowedComponents: ["C-INPUT", "C-NOT", "C-OUTPUT"],
  simulator: { engine: "simulator-js", version: "2" },
  visibleTests: [
    {
      id: "on",
      description: "Input reaches lamp",
      vectors: [{ inputs: { input: 1 }, outputs: { output: 0 } }],
    },
  ],
  hiddenTestRefs: ["hidden:intro-inverter:1"],
  workload: { name: "steady", demand: 1 },
  submission: { requiredEvidence: ["project", "test-results"], maxAttempts: 3 },
  rubric: [{ id: "truth", label: "Correct truth table", points: 10 }],
};

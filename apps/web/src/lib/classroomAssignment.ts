import { createEmptyProject, validateProject, type ProjectDocument } from "@signal-foundry/project-model";
import { createComponentId, createWireId } from "@signal-foundry/core";

export const CLASSROOM_ASSIGNMENT_VERSION = 1 as const;

export type AssignmentTest = Readonly<{
  id: string;
  description: string;
  vectors: readonly Readonly<{ inputs: Readonly<Record<string, number>>; outputs: Readonly<Record<string, number>> }>[];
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
  submission: Readonly<{ requiredEvidence: readonly ("project" | "test-results" | "explanation")[]; maxAttempts: number }>;
  rubric: readonly Readonly<{ id: string; label: string; points: number }>[];
}>;

export type AssignmentValidation = Readonly<{ ok: true; value: AssignmentArtifact } | { ok: false; issues: readonly string[] }>;

function issue(path: string, message: string): string { return `${path}: ${message}`; }

export function validateAssignmentArtifact(input: unknown, simulatorVersion?: string): AssignmentValidation {
  const a = input as Partial<AssignmentArtifact> | null;
  const issues: string[] = [];
  if (!a || typeof a !== "object") return { ok: false, issues: ["artifact: expected object"] };
  if (a.version !== CLASSROOM_ASSIGNMENT_VERSION) issues.push(issue("version", "unsupported assignment version"));
  for (const key of ["id", "title"] as const) if (typeof a[key] !== "string" || !a[key]!.trim()) issues.push(issue(key, "required non-empty string"));
  if (!a.starterProject || !validateProject(a.starterProject).ok) issues.push(issue("starterProject", "invalid project document"));
  if (!Array.isArray(a.allowedComponents) || a.allowedComponents.length === 0 || a.allowedComponents.some((x) => typeof x !== "string" || !x.trim()) || new Set(a.allowedComponents).size !== a.allowedComponents.length) issues.push(issue("allowedComponents", "must contain unique, non-blank component type ids"));
  if (!a.simulator || !["simulator-js", "simulator-wasm"].includes(a.simulator.engine) || typeof a.simulator.version !== "string" || !a.simulator.version) issues.push(issue("simulator", "invalid engine/version profile"));
  else if (simulatorVersion && a.simulator.version !== simulatorVersion) issues.push(issue("simulator.version", `mismatch: assignment requires ${a.simulator.version}, runtime is ${simulatorVersion}`));
  if (!Array.isArray(a.visibleTests) || a.visibleTests.some((x) => !x || typeof x.id !== "string" || !x.id.trim() || !Array.isArray(x.vectors) || x.vectors.some((v: any) => !v || !v.inputs || !v.outputs || Object.values(v.inputs).some((n) => !Number.isFinite(n) || (n !== 0 && n !== 1)) || Object.values(v.outputs).some((n) => !Number.isFinite(n) || (n !== 0 && n !== 1)))) || (Array.isArray(a.visibleTests) && new Set(a.visibleTests.map((x) => x?.id)).size !== a.visibleTests.length)) issues.push(issue("visibleTests", "must contain unique ids and finite 0/1 input/output vectors"));
  if (!Array.isArray(a.hiddenTestRefs) || a.hiddenTestRefs.some((x) => typeof x !== "string" || !/^[A-Za-z0-9][A-Za-z0-9:_-]*$/.test(x)) || (Array.isArray(a.hiddenTestRefs) && new Set(a.hiddenTestRefs).size !== a.hiddenTestRefs.length)) issues.push(issue("hiddenTestRefs", "must contain unique opaque identifiers"));
  if (a.workload && (typeof a.workload.name !== "string" || typeof a.workload.demand !== "number" || !Number.isFinite(a.workload.demand) || a.workload.demand < 0)) issues.push(issue("workload", "invalid optional workload"));
  if (!a.submission || !Array.isArray(a.submission.requiredEvidence) || a.submission.requiredEvidence.some((x) => !["project", "test-results", "explanation"].includes(x)) || new Set(a.submission.requiredEvidence).size !== a.submission.requiredEvidence.length || typeof a.submission.maxAttempts !== "number" || !Number.isInteger(a.submission.maxAttempts) || a.submission.maxAttempts < 1) issues.push(issue("submission", "invalid unique required evidence or attempt limit"));
  if (!Array.isArray(a.rubric) || a.rubric.length === 0 || a.rubric.some((x) => !x || typeof x.id !== "string" || !x.id.trim() || typeof x.label !== "string" || !x.label.trim() || typeof x.points !== "number" || !Number.isFinite(x.points) || x.points < 0) || (Array.isArray(a.rubric) && new Set(a.rubric.map((x) => x?.id)).size !== a.rubric.length)) issues.push(issue("rubric", "must contain unique, finite, non-negative scored criteria"));
  return issues.length ? { ok: false, issues } : { ok: true, value: a as AssignmentArtifact };
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, canonical(v)]));
  return value;
}

export function encodeAssignmentArtifact(artifact: AssignmentArtifact): string {
  const result = validateAssignmentArtifact(artifact);
  if (!result.ok) throw new Error(`Invalid assignment: ${result.issues.join("; ")}`);
  return JSON.stringify(canonical(result.value));
}

export function decodeAssignmentArtifact(encoded: string, simulatorVersion?: string): AssignmentValidation {
  try { return validateAssignmentArtifact(JSON.parse(encoded), simulatorVersion); }
  catch { return { ok: false, issues: ["artifact: invalid JSON"] }; }
}

export const INTRO_ASSIGNMENT_ID = "intro-inverter-v1";

function introStarterProject(): ProjectDocument {
  const project = createEmptyProject({ name: "First light", defaultCircuitName: "First light" });
  const circuitId = project.activeCircuitId!;
  const input = createComponentId(), not = createComponentId(), output = createComponentId(), wire = createWireId();
  const circuit = { id: circuitId, name: "First light", components: [
    { id: input, typeId: "C-INPUT", position: { x: 120, y: 180 }, rotation: 0 as const, properties: { label: "IN" } },
    { id: not, typeId: "C-NOT", position: { x: 360, y: 180 }, rotation: 0 as const, properties: {} },
    { id: output, typeId: "C-OUTPUT", position: { x: 600, y: 180 }, rotation: 0 as const, properties: { label: "LAMP" } },
  ], wires: [{ id: wire, points: [{ x: 168, y: 180 }, { x: 360, y: 180 }], start: { componentId: input, pinId: "out", role: "source" as const }, end: { componentId: not, pinId: "in", role: "target" as const } }] };
  return { ...project, circuits: [{ id: circuitId, name: "First light" }], circuitDocuments: { [circuitId]: circuit } };
}

/** Local sample used by the Classroom route; hosted roster/LMS data is deliberately absent. */
export const INTRO_ASSIGNMENT: AssignmentArtifact = {
  version: 1,
  id: INTRO_ASSIGNMENT_ID,
  title: "First light",
  starterProject: introStarterProject(),
  allowedComponents: ["C-INPUT", "C-NOT", "C-OUTPUT"],
  simulator: { engine: "simulator-js", version: "2" },
  visibleTests: [{ id: "on", description: "Input reaches lamp", vectors: [{ inputs: { input: 1 }, outputs: { output: 0 } }] }],
  hiddenTestRefs: ["hidden:intro-inverter:1"],
  workload: { name: "steady", demand: 1 },
  submission: { requiredEvidence: ["project", "test-results"], maxAttempts: 3 },
  rubric: [{ id: "truth", label: "Correct truth table", points: 10 }],
};

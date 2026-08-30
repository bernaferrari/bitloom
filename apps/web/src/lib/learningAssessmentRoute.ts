import type { MissionCheck } from "./missions";
import { assessmentById, type LearningAssessment } from "./learningEvidence";
import { createAndSaveProject, saveProject } from "./projectStore";

const RESULT_KEY_PREFIX = "signal-foundry.circuit-assessment.v1";

const ASSESSMENT_SKILL: Readonly<Record<string, string>> = {
  "logic-inverter-v1": "boolean_algebra",
  "logic-and-v1": "boolean_algebra",
  "state-register-v1": "sequential_timing",
};

const ASSESSMENT_SEED: Readonly<Record<string, string>> = {
  "logic-inverter-v1": "inverter",
  "logic-and-v1": "and",
  "state-register-v1": "reg-hold",
};

export type CircuitAssessmentResult = Readonly<{
  assessmentId: string;
  projectId: string;
  ok: boolean;
  passed: number;
  total: number;
  message: string;
  attempts: number;
  updatedAt: string;
}>;

type AssessmentStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function resultKey(projectId: string, assessmentId: string): string {
  return `${RESULT_KEY_PREFIX}:${projectId}:${assessmentId}`;
}

function safeStorage(storage?: AssessmentStorage | null): AssessmentStorage | null {
  if (storage !== undefined) return storage;
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function circuitAssessmentSkillId(assessmentId: string): string | null {
  return ASSESSMENT_SKILL[assessmentId] ?? null;
}

export function createCircuitAssessmentProject(
  assessmentId: string,
): { assessment: LearningAssessment; projectId: string; href: string } | null {
  const assessment = assessmentById(assessmentId);
  if (!assessment) return null;
  const project = createAndSaveProject(`Assessment · ${assessment.objective}`);
  saveProject({
    ...project,
    metadata: {
      ...project.metadata,
      workspaceMode: "mission",
      missionId: assessment.missionId,
      learningAssessmentId: assessment.id,
    },
  });
  try {
    sessionStorage.setItem(`cs:mission:${project.id}`, assessment.missionId);
    sessionStorage.setItem(
      `cs:seed:${project.id}`,
      ASSESSMENT_SEED[assessment.id] ?? assessment.missionId,
    );
    sessionStorage.removeItem(`cs:freePlay:${project.id}`);
  } catch {
    // Durable project metadata still launches the assessment mission.
  }
  return {
    assessment,
    projectId: project.id,
    href: `/project/${encodeURIComponent(project.id)}?assessment=${encodeURIComponent(assessment.id)}`,
  };
}

export function parseCircuitAssessmentResult(raw: string | null): CircuitAssessmentResult | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<CircuitAssessmentResult>;
    if (
      typeof value.assessmentId !== "string" ||
      typeof value.projectId !== "string" ||
      typeof value.ok !== "boolean" ||
      !Number.isSafeInteger(value.passed) ||
      !Number.isSafeInteger(value.total) ||
      typeof value.message !== "string" ||
      !Number.isSafeInteger(value.attempts) ||
      typeof value.updatedAt !== "string" ||
      !Number.isFinite(Date.parse(value.updatedAt))
    ) {
      return null;
    }
    return value as CircuitAssessmentResult;
  } catch {
    return null;
  }
}

export function loadCircuitAssessmentResult(
  projectId: string,
  assessmentId: string,
  storage?: AssessmentStorage | null,
): CircuitAssessmentResult | null {
  const target = safeStorage(storage);
  if (!target) return null;
  try {
    const result = parseCircuitAssessmentResult(target.getItem(resultKey(projectId, assessmentId)));
    return result?.projectId === projectId && result.assessmentId === assessmentId ? result : null;
  } catch {
    return null;
  }
}

export function saveCircuitAssessmentResult(
  projectId: string,
  assessmentId: string,
  check: MissionCheck,
  now = new Date(),
  storage?: AssessmentStorage | null,
): CircuitAssessmentResult {
  const target = safeStorage(storage);
  const previous = loadCircuitAssessmentResult(projectId, assessmentId, target);
  const result: CircuitAssessmentResult = {
    assessmentId,
    projectId,
    ok: check.ok,
    passed: check.passed,
    total: check.total,
    message: check.message ?? (check.ok ? "Assessment passed" : "Keep debugging and try again"),
    attempts: (previous?.attempts ?? 0) + 1,
    updatedAt: now.toISOString(),
  };
  try {
    target?.setItem(resultKey(projectId, assessmentId), JSON.stringify(result));
  } catch {
    // Assessment completion remains usable when device-local storage is unavailable.
  }
  return result;
}

export function clearCircuitAssessmentResult(
  projectId: string,
  assessmentId: string,
  storage?: AssessmentStorage | null,
): void {
  const target = safeStorage(storage);
  try {
    target?.removeItem(resultKey(projectId, assessmentId));
  } catch {
    // Retry still works in memory.
  }
}

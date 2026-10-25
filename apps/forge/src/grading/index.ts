import type { Project } from "../model/types";
import { parseSpec } from "./forgeSpec";
import { grade, type GradeOptions } from "./grade";
import { formatReport } from "./report";
import { SpecError, type GradeResult, type GradeSpec } from "./types";

/*
 * Autograding, shared by the browser (classroom preview) and apps/forge-grader (CLI, Gradescope).
 * Both call `grade` with the same spec, so a student sees exactly the result they will be graded on.
 */

export { grade, findCircuit, measure, DEFAULT_LIMITS, type GradeOptions } from "./grade";
export { parseSpec, readForgeSpec, FORGE_SPEC_FORMAT, type SpecSources } from "./forgeSpec";
export { parseLogisimVectors, specFromLogisimVectors, type VectorTable } from "./logisimVectors";
export { bindPins, circuitPins, suggestLabel, type BoundPin, type CircuitPin, type CircuitPins } from "./pins";
export { formatReport, formatMetrics, testOutput, toGradescope, gradescopeFailure, type GradescopeResults, type GradescopeTest } from "./report";
export { loadSubmission, reportNotes, SubmissionError, type ImportCirc, type LoadedSubmission, type LoadOptions } from "./submission";
export { parseValue, formatValue, ValueError, type Pattern } from "./values";
export * from "./types";

export type BrowserGrade = { ok: true; result: GradeResult; text: string } | { ok: false; error: string };

/**
 * Grade the board a student has open, before they submit. `spec` is the teacher's spec (an object,
 * Forge JSON text, or a Logisim test vector file). A broken spec comes back as `error`, not a throw.
 */
export function gradeInBrowser(project: Project, spec: GradeSpec | string, opts: GradeOptions = {}): BrowserGrade {
  try {
    const parsed = typeof spec === "string" ? parseSpec(spec) : spec;
    const result = grade(project, parsed, opts);
    return { ok: true, result, text: formatReport(result) };
  } catch (error) {
    if (error instanceof SpecError) return { ok: false, error: `The assignment's tests have a problem (${error.message}). Tell your teacher.` };
    throw error;
  }
}

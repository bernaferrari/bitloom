import type { AssessmentMode } from "./assessmentPanelModel";

export function defaultAssessmentMode(mode: AssessmentMode | undefined): AssessmentMode {
  return mode ?? "practice";
}

export function closedToolDefault(mode: AssessmentMode): boolean {
  return mode !== "practice";
}

export function shouldSkipClosedFinalize(
  hasSummary: boolean,
  graded: boolean,
): boolean {
  return hasSummary || !graded;
}

export function shouldRunTimeUp(
  hasSummary: boolean,
  delayedLocked: boolean,
): boolean {
  return !hasSummary && !delayedLocked;
}

export function shouldRunAutosave(opts: {
  restore: boolean;
  hasSummary: boolean;
  delayedLocked: boolean;
}): boolean {
  return opts.restore && !opts.hasSummary && !opts.delayedLocked;
}

export function pathToastMs(): number {
  return 3600;
}

export function nextQuestionIndex(idx: number): number {
  return idx + 1;
}

export function isLastQuestion(next: number, total: number): boolean {
  return next >= total;
}

export function showDraftBanner(hasBootDraft: boolean, hasSummary: boolean): boolean {
  return hasBootDraft && !hasSummary;
}

export function examTickMs(): number {
  return 1000;
}

export function isTimeUpTick(seconds: number): boolean {
  return seconds <= 1;
}

export function emptyAnswers(): Record<string, string> {
  return {};
}

export function maybeClampIdx(idx: number, next: number): number | null {
  return next !== idx ? next : null;
}

export function bootField<T>(draftValue: T | undefined, fallback: T): T {
  return draftValue ?? fallback;
}

import { markGate1StaticReady } from "../lib/campaignPaths";
import {
  scheduleNextReview,
  nextConsecutivePasses,
  type RetrievalSchedule,
} from "../lib/retrievalSchedule";
import { type QuizItem, scoreQuizAnswer } from "../lib/quiz1Bank";
import { applyClosedToolPass, scoreClosedToolForm } from "./assessmentFinalize";
import {
  type AssessmentMode,
  type ExamResultRow,
  appendSubmitRow,
  buildAutosaveDraft,
  clearExamDraft,
  examDraftSignature,
  initialExamSeconds,
  isGradedClosedMode,
  mergeCurrentAnswer,
  persistExamWeakDomains,
  practiceSessionOutcome,
  shouldPersistExamDraft,
  writeExamDraft,
} from "./assessmentPanelModel";
import { isLastQuestion, nextQuestionIndex, shouldSkipClosedFinalize } from "./assessmentSession";
import type { LocaleId } from "../lib/i18n";

export function applyClosedFinalize(opts: {
  hasSummary: boolean;
  mode: AssessmentMode;
  items: QuizItem[];
  answers: Record<string, string>;
  locale: LocaleId;
}): {
  form: ReturnType<typeof scoreClosedToolForm>;
  toast: ReturnType<typeof applyClosedToolPass>;
} | null {
  if (shouldSkipClosedFinalize(opts.hasSummary, isGradedClosedMode(opts.mode))) return null;
  const form = scoreClosedToolForm(opts.mode, opts.items, opts.answers);
  persistExamWeakDomains(form.domainFail ?? []);
  const toast = applyClosedToolPass(opts.mode, form, opts.locale);
  clearExamDraft();
  return { form, toast };
}

export function applySubmitStep(opts: {
  item: QuizItem | undefined;
  answer: string;
  answers: Record<string, string>;
  results: ExamResultRow[];
  idx: number;
  total: number;
}): {
  answers: Record<string, string>;
  results: ExamResultRow[];
  next: number;
  last: boolean;
  text: string;
} | null {
  const it = opts.item;
  if (!it) return null;
  const answers = mergeCurrentAnswer(opts.answers, it, opts.answer);
  const results = appendSubmitRow(opts.results, it.id, scoreQuizAnswer(it, opts.answer));
  const next = nextQuestionIndex(opts.idx);
  return { answers, results, next, last: isLastQuestion(next, opts.total), text: opts.answer };
}

export function applyPracticeDone(
  results: ExamResultRow[],
): ReturnType<typeof practiceSessionOutcome> {
  const outcome = practiceSessionOutcome(results);
  if (outcome.markReady) markGate1StaticReady();
  return outcome;
}

/** SM-2-lite next review for a completed session: fold the graded rows into a
 *  pass streak (any fail resets to 0), then place the next review one ladder
 *  rung past it. Null while nothing is graded yet. */
export function sessionNextReview(
  results: readonly ExamResultRow[],
  now: Date,
): RetrievalSchedule | null {
  if (results.length === 0) return null;
  const streak = results.reduce((n, row) => nextConsecutivePasses(n, row.ok ? "pass" : "fail"), 0);
  return scheduleNextReview(now, streak - 1, streak > 0 ? "pass" : "fail");
}

export function applyRetryReset(mode: AssessmentMode) {
  clearExamDraft();
  return {
    idx: 0,
    answer: "",
    results: [] as ExamResultRow[],
    answers: {} as Record<string, string>,
    examSummary: null,
    seconds: initialExamSeconds(mode, null),
  };
}

export function applyAutosaveWrite(opts: {
  lastSig: string;
  lastWriteAt: number;
  now: number;
  draft: ReturnType<typeof buildAutosaveDraft>;
}): { sig: string; at: number } | null {
  const sig = examDraftSignature(opts.draft);
  if (
    !shouldPersistExamDraft({
      contentChanged: sig !== opts.lastSig,
      lastWriteAt: opts.lastWriteAt,
      now: opts.now,
    })
  )
    return null;
  writeExamDraft(opts.draft);
  return { sig, at: opts.now };
}

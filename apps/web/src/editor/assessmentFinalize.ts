import { achievementCopy } from "../lib/achievementCopy";
import { publishAchievementUnlock, achievementById } from "../lib/achievements";
import { markGate1StaticReady } from "../lib/campaignPaths";
import { markDelayedComplete, markPathDelayedComplete } from "../lib/delayedRetrieval";
import { recordExamPass } from "../lib/examGate";
import type { LocaleId } from "../lib/i18n";
import { scoreExamForm, scorePathHeldOut, type QuizItem } from "../lib/quiz1Bank";
import {
  type AssessmentMode,
  type ExamResultRow,
  closedToolPassKinds,
  fillMissingExamResults,
  mergeCurrentAnswer,
} from "./assessmentPanelModel";

export function scoreClosedToolForm(
  mode: AssessmentMode,
  items: QuizItem[],
  answers: Record<string, string>,
) {
  return mode === "path" ? scorePathHeldOut(answers, items) : scoreExamForm(items, answers);
}

export function applyClosedToolPass(
  mode: AssessmentMode,
  form: { pass: boolean; overall: number; domainScores: Record<string, number> },
  locale: LocaleId,
): { title: string; blurb: string } | null {
  if (!form.pass) return null;
  const kinds = closedToolPassKinds(mode);
  if (kinds.recordExam) {
    recordExamPass(form.overall, form.domainScores);
    markGate1StaticReady();
  }
  if (kinds.markDelayed) {
    markDelayedComplete();
    markGate1StaticReady();
  }
  if (kinds.markPath) {
    markGate1StaticReady();
    try {
      markPathDelayedComplete();
    } catch {
      /* */
    }
  }
  if (!kinds.unlockGate2) return null;
  try {
    const fresh = publishAchievementUnlock("gate2_transfer");
    if (!fresh) return null;
    const meta = achievementById("gate2_transfer");
    const face = achievementCopy("gate2_transfer", locale, {
      ...(meta?.title ? { title: meta.title } : {}),
      ...(meta?.blurb ? { blurb: meta.blurb } : {}),
    });
    return { title: face.title, blurb: face.blurb };
  } catch {
    return null;
  }
}

export function timeUpPayload(
  items: QuizItem[],
  idx: number,
  answer: string,
  answers: Record<string, string>,
  results: ExamResultRow[],
  score: (item: QuizItem, text: string) => { ok: boolean; score: number },
): { answers: Record<string, string>; results: ExamResultRow[] } {
  const ans = mergeCurrentAnswer(answers, items[idx], answer);
  return { answers: ans, results: fillMissingExamResults(items, ans, results, score) };
}

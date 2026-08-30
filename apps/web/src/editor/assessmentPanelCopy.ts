import { formatDelayedCountdown } from "../lib/delayedRetrieval";
import { READINESS } from "../lib/foundryCurriculum";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { humanizeDomain, type AssessmentMode, type VoltageClass } from "./assessmentPanelModel";

export function assessmentTitle(mode: AssessmentMode, locale: LocaleId): string {
  if (mode === "exam") return t("quiz.examTitle", locale);
  if (mode === "delayed") return t("quiz.delayedTitle", locale);
  if (mode === "heldout") return t("quiz.heldoutTitle", locale);
  if (mode === "path") return t("quiz.pathTitle", locale);
  return t("quiz.practiceTitle", locale);
}

export function assessmentModeBlurb(mode: AssessmentMode, locale: LocaleId): string {
  return mode === "practice" ? t("quiz.practiceBlurb", locale) : t("quiz.closedTool", locale);
}

export function assessmentExamTip(
  mode: AssessmentMode,
  locale: LocaleId,
): { goal: string; blurb: string; autograde: string } {
  const practice = mode === "practice";
  return {
    goal: practice ? t("exam.tipPracticeGoal", locale) : t("exam.tipExamGoal", locale),
    blurb: practice ? t("exam.tipPracticeBlurb", locale) : t("exam.tipExamBlurb", locale),
    autograde: practice ? t("quiz.autogradeNote", locale) : t("quiz.autogradeNoteHeldout", locale),
  };
}

export function assessmentResultTip(
  mode: AssessmentMode,
  pass: boolean,
  locale: LocaleId,
): { goal: string; blurb: string } {
  if (mode === "path") {
    return pass
      ? { goal: t("exam.pathPassGoal", locale), blurb: t("exam.pathPassBlurb", locale) }
      : { goal: t("exam.pathFailGoal", locale), blurb: t("exam.pathFailBlurb", locale) };
  }
  return pass
    ? { goal: t("exam.resultPassGoal", locale), blurb: t("exam.resultPassBlurb", locale) }
    : { goal: t("exam.resultFailGoal", locale), blurb: t("exam.resultFailBlurb", locale) };
}

export function retryCtaLabel(passed: boolean, locale: LocaleId): string {
  return passed ? t("quiz.retakeMastery", locale) : t("quiz.retry", locale);
}

export function rebuildScaffoldKindLabel(scaffold: string, locale: LocaleId): string {
  if (scaffold === "blueprint") return t("exam.rebuildKindBlueprint", locale);
  if (scaffold === "predict" || scaffold === "timed") return t("exam.rebuildKindPredict", locale);
  return t("exam.rebuildKindLiving", locale);
}

export function livingLabsBlurb(mode: AssessmentMode, locale: LocaleId): string {
  return mode === "path"
    ? t("exam.pathLivingLabsBlurb", locale)
    : t("exam.rebuildLabsBlurb", locale);
}

export function rebuildLabCtaLabel(
  lab: { domainId: string; title: string; scaffold: string },
  locale: LocaleId,
): string {
  return t("exam.rebuildLabCta", locale)
    .replace("{domain}", humanizeDomain(lab.domainId, locale))
    .replace("{lab}", lab.title)
    .replace("{kind}", rebuildScaffoldKindLabel(lab.scaffold, locale));
}

export function specialtyElectiveCta(
  lab: { domainId: string; title: string },
  locale: LocaleId,
): string {
  return t("exam.specialtyElectiveCta", locale)
    .replace("{domain}", humanizeDomain(lab.domainId, locale))
    .replace("{lab}", lab.title);
}

export function resultRowScoreLabel(ok: boolean, score: number, locale: LocaleId): string {
  return `${ok ? t("quiz.rowOk", locale) : t("quiz.rowWeak", locale)} · ${(score * 100).toFixed(0)}%`;
}

export function overallNeedLabel(overall: number, locale: LocaleId): string {
  return t("quiz.overallNeed", locale)
    .replace("{pct}", (overall * 100).toFixed(0))
    .replace("{need}", (READINESS.examOverall * 100).toFixed(0))
    .replace("{floor}", (READINESS.examDomainFloor * 100).toFixed(0));
}

export function weakDomainsLabel(domainFail: string[], locale: LocaleId): string {
  return t("quiz.weakDomains", locale).replace(
    "{list}",
    domainFail.map((d) => humanizeDomain(d, locale)).join(" · "),
  );
}

export function itemProgressLabel(
  n: number,
  total: number,
  domain: string,
  locale: LocaleId,
): string {
  return t("quiz.itemProgress", locale)
    .replace("{n}", String(n))
    .replace("{total}", String(total))
    .replace("{domain}", domain);
}

export function timeRemainingAria(mmss: string, locale: LocaleId): string {
  return t("quiz.timeRemaining", locale).replace("{t}", mmss);
}

export function delayedLockCountdown(status: string, locale: LocaleId, now = Date.now()): string {
  return status === "locked_no_cert"
    ? t("quiz.finishCertFirst", locale)
    : t("quiz.delayedRemaining", locale).replace("{time}", formatDelayedCountdown(now, locale));
}

export function voltageClassLabel(cls: VoltageClass, locale: LocaleId): string {
  if (cls === "valid0") return t("volt.valid0", locale);
  if (cls === "valid1") return t("volt.valid1", locale);
  return t("volt.invalid", locale);
}

export function voltageVinLabel(v: number, locale: LocaleId): string {
  return t("volt.vinEq", locale).replace("{v}", v.toFixed(2));
}

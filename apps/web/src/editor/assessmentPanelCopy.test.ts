import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { READINESS } from "../lib/foundryCurriculum";
import {
  assessmentExamTip,
  assessmentModeBlurb,
  assessmentResultTip,
  assessmentTitle,
  delayedLockCountdown,
  itemProgressLabel,
  livingLabsBlurb,
  overallNeedLabel,
  rebuildLabCtaLabel,
  rebuildScaffoldKindLabel,
  resultRowScoreLabel,
  retryCtaLabel,
  specialtyElectiveCta,
  timeRemainingAria,
  voltageClassLabel,
  voltageVinLabel,
  weakDomainsLabel,
} from "./assessmentPanelCopy";

describe("assessment panel copy — chrome and tips", () => {
  it("maps each mode to the existing title/blurb/tip keys", () => {
    expect(assessmentTitle("exam", "en")).toBe(t("quiz.examTitle", "en"));
    expect(assessmentTitle("delayed", "en")).toBe(t("quiz.delayedTitle", "en"));
    expect(assessmentTitle("heldout", "en")).toBe(t("quiz.heldoutTitle", "en"));
    expect(assessmentTitle("path", "en")).toBe(t("quiz.pathTitle", "en"));
    expect(assessmentTitle("practice", "en")).toBe(t("quiz.practiceTitle", "en"));
    expect(assessmentModeBlurb("practice", "en")).toBe(t("quiz.practiceBlurb", "en"));
    expect(assessmentModeBlurb("exam", "en")).toBe(t("quiz.closedTool", "en"));

    const practice = assessmentExamTip("practice", "en");
    expect(practice.goal).toBe(t("exam.tipPracticeGoal", "en"));
    expect(practice.blurb).toBe(t("exam.tipPracticeBlurb", "en"));
    expect(practice.autograde).toBe(t("quiz.autogradeNote", "en"));
    const exam = assessmentExamTip("path", "en");
    expect(exam.goal).toBe(t("exam.tipExamGoal", "en"));
    expect(exam.blurb).toBe(t("exam.tipExamBlurb", "en"));
    expect(exam.autograde).toBe(t("quiz.autogradeNoteHeldout", "en"));
  });

  it("keeps path vs exam result-tip branches", () => {
    expect(assessmentResultTip("path", true, "en")).toEqual({
      goal: t("exam.pathPassGoal", "en"),
      blurb: t("exam.pathPassBlurb", "en"),
    });
    expect(assessmentResultTip("path", false, "pt-BR")).toEqual({
      goal: t("exam.pathFailGoal", "pt-BR"),
      blurb: t("exam.pathFailBlurb", "pt-BR"),
    });
    expect(assessmentResultTip("exam", true, "en")).toEqual({
      goal: t("exam.resultPassGoal", "en"),
      blurb: t("exam.resultPassBlurb", "en"),
    });
    expect(assessmentResultTip("heldout", false, "en")).toEqual({
      goal: t("exam.resultFailGoal", "en"),
      blurb: t("exam.resultFailBlurb", "en"),
    });
  });

  it("keeps retry / rebuild / specialty CTA wording", () => {
    expect(retryCtaLabel(true, "en")).toBe(t("quiz.retakeMastery", "en"));
    expect(retryCtaLabel(false, "en")).toBe(t("quiz.retry", "en"));
    expect(rebuildScaffoldKindLabel("blueprint", "en")).toBe(t("exam.rebuildKindBlueprint", "en"));
    expect(rebuildScaffoldKindLabel("predict", "en")).toBe(t("exam.rebuildKindPredict", "en"));
    expect(rebuildScaffoldKindLabel("timed", "en")).toBe(t("exam.rebuildKindPredict", "en"));
    expect(rebuildScaffoldKindLabel("living", "en")).toBe(t("exam.rebuildKindLiving", "en"));
    expect(livingLabsBlurb("path", "en")).toBe(t("exam.pathLivingLabsBlurb", "en"));
    expect(livingLabsBlurb("exam", "en")).toBe(t("exam.rebuildLabsBlurb", "en"));
    expect(
      rebuildLabCtaLabel({ domainId: "cmos", title: "CMOS invert", scaffold: "blueprint" }, "en"),
    ).toContain("CMOS invert");
    expect(specialtyElectiveCta({ domainId: "cmos", title: "Desk" }, "en")).toContain("Desk");
  });

  it("formats result rows, overall need, and delayed lock copy", () => {
    expect(resultRowScoreLabel(true, 1, "en")).toBe(`${t("quiz.rowOk", "en")} · 100%`);
    expect(resultRowScoreLabel(false, 0.25, "en")).toBe(`${t("quiz.rowWeak", "en")} · 25%`);
    expect(overallNeedLabel(0.72, "en")).toBe(
      t("quiz.overallNeed", "en")
        .replace("{pct}", "72")
        .replace("{need}", (READINESS.examOverall * 100).toFixed(0))
        .replace("{floor}", (READINESS.examDomainFloor * 100).toFixed(0)),
    );
    expect(itemProgressLabel(2, 8, "CMOS logic", "en")).toBe(
      t("quiz.itemProgress", "en")
        .replace("{n}", "2")
        .replace("{total}", "8")
        .replace("{domain}", "CMOS logic"),
    );
    expect(timeRemainingAria("12:00", "en")).toBe(
      t("quiz.timeRemaining", "en").replace("{t}", "12:00"),
    );
    expect(delayedLockCountdown("locked_no_cert", "en")).toBe(t("quiz.finishCertFirst", "en"));
    expect(weakDomainsLabel(["cmos"], "en")).toMatch(/CMOS/i);
    expect(voltageClassLabel("valid0", "en")).toBe(t("volt.valid0", "en"));
    expect(voltageClassLabel("valid1", "en")).toBe(t("volt.valid1", "en"));
    expect(voltageClassLabel("invalid", "en")).toBe(t("volt.invalid", "en"));
    expect(voltageVinLabel(2.5, "en")).toBe(t("volt.vinEq", "en").replace("{v}", "2.50"));
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const analytics = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");
const project = readFileSync(join(here, "../pages/ProjectPage.tsx"), "utf8");
const faq = readFileSync(join(here, "../../../../apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
const ship = readFileSync(join(here, "../../../../apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");
const stranger = readFileSync(join(here, "../../../../apps/desktop/steam/STRANGER_PANEL.md"), "utf8");

describe("exam/quiz/analytics/project entry points use /#support", () => {
  it("routes distressed players to expanded Home Support FAQ", () => {
    expect(panel).toMatch(/data-exam-home[\s\S]*href="\/#support"|href="\/#support"[\s\S]*data-exam-home/);
    expect(quiz).toMatch(/navigate\("\/#support"\)/);
    expect(quiz).toMatch(/data-quiz-support-link/);
    expect(quiz).toMatch(/href="\/#support"/);
    expect(analytics).toMatch(/href="\/#support"/);
    expect(project).toMatch(/href="\/#support"/);
    expect(t("quiz.supportTipLink", "en")).toMatch(/Support FAQ|Home/i);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/#support/);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/#support/);
    expect(faq).toMatch(/#support/);
    expect(ship).toMatch(/#support/);
    expect(stranger).toMatch(/#support/);
  });
});

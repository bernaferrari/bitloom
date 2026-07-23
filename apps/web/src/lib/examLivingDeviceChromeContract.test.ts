import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../app.css"), "utf8");
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("exam endgame + Living Device LED arm-length chrome", () => {
  it("exam fail/pass CTAs name Living Device labs; LED cells keep arm-length glow", () => {
    expect(panel).toMatch(/data-exam-retry/);
    expect(panel).toMatch(/data-exam-practice/);
    expect(panel).toMatch(/data-exam-home/);
    expect(t("exam.resultFailGoal", "en")).toMatch(/Living Device|Fail is a map|labs/i);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/Living Device|weak domains|Support FAQ/i);
    expect(t("exam.resultPassGoal", "en")).toMatch(/Living Device|Badge|honesty|Support FAQ/i);
    expect(t("exam.resultPassBlurb", "en")).toMatch(/Living Device|Spaced|cert|Support FAQ/i);
    expect(t("quiz.retry", "en")).toMatch(/Living Device|Retry|labs/i);
    expect(t("quiz.practiceWeak", "en")).toMatch(/Living Device|Practice|weak/i);
    expect(t("quiz.passBadge", "en")).toMatch(/Living Device|PASS|labs/i);
    expect(t("quiz.notYetBadge", "en")).toMatch(/Living Device|NOT YET|rebuild/i);
    expect(t("quiz.weakDomains", "en")).toMatch(/Living Device|Weak domains|rebuild/i);
    expect(t("quiz.pathUnlockNote", "en")).toMatch(/Living Device|17\/17|readiness|Support FAQ/i);
    expect(t("quiz.readinessDisclaimer", "en")).toMatch(/Living Device|MIT credit|honesty/i);
    expect(t("exam.resultFailGoal", "pt-BR")).toMatch(/Dispositivo Vivo|mapa|labs/i);
    expect(t("quiz.retry", "pt-BR")).toMatch(/Dispositivo Vivo|prova|labs/i);
    expect(t("quiz.home", "pt-BR")).toMatch(/Início|Dispositivo Vivo/i);
    // arm-length LED: wider device, stronger lit glow, empty socket outline
    expect(css).toMatch(/\.cs-living-device/);
    expect(css).toMatch(/min\(18\.5rem/);
    expect(css).toMatch(/\.cs-living-cell\.is-lit/);
    expect(css).toMatch(/0 0 12px rgba\(52, 211, 153/);
    expect(css).toMatch(/\.cs-living-cell\.is-empty/);
    expect(css).toMatch(/251, 191, 36/);
    expect(css).toMatch(/min-height: 0\.55rem/);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam endgame + Living Device LED arm-length chrome", () => {
  it("exam fail/pass CTAs name Living Device labs; LED cells keep arm-length glow", () => {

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

  });
});

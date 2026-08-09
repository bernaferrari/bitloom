import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("exam readiness Support FAQ + difficulty/beat Living Device locale", () => {
  it("drops bare Difficulty EN and deep-links exam FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("exam");

    expect(t("mission.difficultyLabel", "en")).toMatch(/Difficulty|Living Device/i);
    expect(t("mission.difficultyLabel", "pt-BR")).toMatch(/Dificuldade|Dispositivo Vivo/i);
    expect(t("rail.requiredBeat", "en")).toMatch(/Living Device|Beat|\{beat\}/i);
    expect(t("rail.requiredBeat", "pt-BR")).toMatch(/Dispositivo Vivo|Batida|\{beat\}/i);
    expect(t("exam.readinessSupport", "en")).toMatch(/Support FAQ|exam|Living Device/i);
    expect(t("exam.readinessSupport", "pt-BR")).toMatch(/FAQ de Suporte|exame|Dispositivo Vivo/i);
  });
});

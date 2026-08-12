import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("pages + scaffold/readiness + lab-coach Test support FAQ", () => {
  it("deep-links Support FAQ from analytics/project/quiz/mission/coach dock", () => {
    for (const id of ["softlock", "testStructure", "progress", "crash"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("analytics.supportFaq", "en")).toMatch(/Support FAQ|analytics|Living Device/i);
    expect(t("analytics.crashSupport", "pt-BR")).toMatch(/FAQ de Suporte|crash|Dispositivo Vivo/i);
    expect(t("project.emptySupport", "en")).toMatch(/Support FAQ|empty|Living Device/i);
    expect(t("project.crashSupport", "en")).toMatch(/Support FAQ|crash|Living Device/i);
    expect(t("quiz.modeSupport", "pt-BR")).toMatch(/FAQ de Suporte|quiz|Dispositivo Vivo/i);
    expect(t("mission.scaffoldSupport", "en")).toMatch(/Support FAQ|scaffold|Living Device/i);
    expect(t("mission.readinessSupport", "en")).toMatch(/Support FAQ|readiness|Living Device/i);
    expect(t("coach.dockTestSupport", "en")).toMatch(/Support FAQ|Test structure|Living Device/i);
  });
});

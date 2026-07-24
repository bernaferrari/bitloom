import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");
const mission = readFileSync(join(root, "apps/web/src/editor/MissionPanel.tsx"), "utf8");

describe("history + Predict coach self-serve Support FAQ", () => {
  it("history deep-links progress; pred coach dispatches testStructure", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(app).toMatch(/data-history-support-faq/);
    expect(app).toMatch(/history\.supportFaq/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(mission).toMatch(/data-pred-coach-support-faq/);
    expect(mission).toMatch(/mission\.predSupport/);
    expect(mission).toMatch(/cs:open-support/);
    expect(mission).toMatch(/topic:\s*"testStructure"/);
    expect(app).toMatch(/cs:open-support/);
    expect(t("history.supportFaq", "en")).toMatch(/Support FAQ|history|Living Device/i);
    expect(t("history.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|histórico|Dispositivo Vivo/i);
    expect(t("mission.predSupport", "en")).toMatch(/Support FAQ|Predict|Living Device/i);
    expect(t("mission.predSupport", "pt-BR")).toMatch(/FAQ de Suporte|Prever|Dispositivo Vivo/i);
  });
});

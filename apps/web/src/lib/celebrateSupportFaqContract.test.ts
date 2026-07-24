import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("celebrate toast + budget tips name Living Device and Support FAQ", () => {
  it("deep-links progress FAQ after clear and budgets stay on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-celebrate-support-faq/);
    expect(app).toMatch(/toast\.celebrateSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(t("toast.celebrateSupport", "en")).toMatch(/Support FAQ|Living Device|lab/i);
    expect(t("toast.celebrateSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|lab/i);
    expect(t("budget.failTipGoal", "en")).toMatch(/Living Device/i);
    expect(t("budget.failTipBlurb", "en")).toMatch(/Living Device|MIT/i);
    expect(t("budget.freeCost", "en")).toMatch(/Living Device/i);
    expect(t("budget.failTipGoal", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("budget.failTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|MIT/i);
    expect(t("budget.freeCost", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});

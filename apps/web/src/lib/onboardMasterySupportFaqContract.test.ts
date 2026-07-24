import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("onboard tip + mastery chips self-serve Support FAQ", () => {
  it("deep-links softlock and exam topics on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(supportFaqCoverageIds()).toContain("exam");
    expect(app).toMatch(/data-onboard-tip-support-faq/);
    expect(app).toMatch(/onboard\.tipSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(app).toMatch(/data-mastery-support-faq/);
    expect(app).toMatch(/mission\.masterySupport/);
    expect(app).toMatch(/data-support-faq=\"exam\"/);
    expect(t("onboard.tipSupport", "en")).toMatch(/Support FAQ|first hour|Living Device/i);
    expect(t("onboard.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|primeira hora|Dispositivo Vivo/i);
    expect(t("mission.masterySupport", "en")).toMatch(/Support FAQ|mastery|Living Device/i);
    expect(t("mission.masterySupport", "pt-BR")).toMatch(/FAQ de Suporte|domínio|Dispositivo Vivo/i);
  });
});

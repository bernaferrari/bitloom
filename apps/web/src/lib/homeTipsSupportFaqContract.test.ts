import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const home = readFileSync(join(root, "apps/web/src/pages/HomePage.tsx"), "utf8");

describe("Home welcome/loop/crash/exam/delayed tips self-serve Support FAQ", () => {
  it("deep-links softlock mit crash exam pathChoice from home chrome", () => {
    for (const id of ["softlock", "mit", "crash", "exam", "pathChoice"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }
    expect(home).toMatch(/data-welcome-tip-support-faq/);
    expect(home).toMatch(/data-home-loop-tip-support-faq/);
    expect(home).toMatch(/data-home-crash-tip-support-faq/);
    expect(home).toMatch(/data-home-exam-tip-support-faq/);
    expect(home).toMatch(/data-home-delayed-tip-support-faq/);
    expect(home).toMatch(/data-home-path-delayed-tip-support-faq/);
    expect(home).toMatch(/data-home-support/);
    expect(t("home.welcomeTipSupport", "en")).toMatch(/Support FAQ|first hour|Living Device/i);
    expect(t("home.loopTipSupport", "en")).toMatch(/Support FAQ|MIT loop|Living Device/i);
    expect(t("home.crashTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|crash|Dispositivo Vivo/i);
    expect(t("home.examTipSupport", "en")).toMatch(/Support FAQ|exam|Living Device/i);
    expect(t("home.delayedTipSupport", "en")).toMatch(/Support FAQ|delayed|Living Device/i);
    expect(t("home.pathDelayedTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|path delayed|Dispositivo Vivo/i);
  });
});

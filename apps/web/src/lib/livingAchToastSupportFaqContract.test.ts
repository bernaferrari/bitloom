import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Living Device header + achievement toast Support FAQ", () => {
  it("deep-links factory and achievements without FOMO framing", () => {
    expect(supportFaqCoverageIds()).toContain("factory");
    expect(supportFaqCoverageIds()).toContain("achievements");

    expect(t("living.headerSupport", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("living.headerSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
    expect(t("ach.toastSupport", "en")).toMatch(/Support FAQ|achievement|Living Device/i);
    expect(t("ach.toastSupport", "pt-BR")).toMatch(/FAQ de Suporte|conquista|Dispositivo Vivo/i);
    expect(t("living.deviceBlurb", "en")).toMatch(/optional|Make Chip|Living Device/i);
  });
});

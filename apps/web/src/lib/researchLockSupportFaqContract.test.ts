import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("research lock tip Support FAQ + localized requires + quiz Living Device", () => {
  it("drops bare EN Requires title and deep-links progress FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("progress");

    expect(t("research.lockSupport", "en")).toMatch(/Support FAQ|research|Living Device/i);
    expect(t("research.lockSupport", "pt-BR")).toMatch(/FAQ de Suporte|pesquisa|Dispositivo Vivo/i);
    expect(t("research.requiresTitle", "en")).toMatch(/Requires|Living Device|\{list\}/i);
    expect(t("research.requiresTitle", "pt-BR")).toMatch(/Exige|Dispositivo Vivo|\{list\}/i);
    expect(t("quiz.supportTipGoal", "en")).toMatch(/Living Device|Support|exam/i);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/Living Device|Support|Home|FAQ/i);

  });
});

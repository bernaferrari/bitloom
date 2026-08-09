import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("fail tips, clear tips, path choice self-serve Support FAQ", () => {
  it("deep-links testStructure factory progress pathChoice and keeps LD copy", () => {
    for (const id of ["testStructure", "factory", "progress", "pathChoice"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("fail.predictTipSupport", "en")).toMatch(/Support FAQ|predict|Living Device/i);
    expect(t("fail.notTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|Teste|Dispositivo Vivo/i);
    expect(t("budget.failTipSupport", "en")).toMatch(/Support FAQ|budget|Living Device/i);
    expect(t("clear.factoryTipSupport", "en")).toMatch(/Support FAQ|Make Chip|Living Device/i);
    expect(t("clear.explainTipSupport", "en")).toMatch(/Support FAQ|explain|Living Device/i);
    expect(t("toast.pathChoiceSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo/i);
    expect(t("analytics.tip", "en")).toMatch(/Living Device/i);
    expect(t("studio.crashBody", "en")).toMatch(/Living Device/i);
    expect(t("studio.fsmPhotoBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("studio.sandboxFirstLightHint", "en")).toMatch(/Living Device/i);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("curriculum spine tip self-serves Support FAQ progress", () => {
  it("deep-links progress FAQ beside Living Device spine tip", () => {
    expect(supportFaqCoverageIds()).toContain("progress");

    expect(t("spine.tipSupport", "en")).toMatch(/Support FAQ|spine|Living Device|curriculum/i);
    expect(t("spine.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|eixo|Dispositivo Vivo|curricul/i);
    expect(t("spine.tipGoal", "en")).toMatch(/Living Device|spine|cert|MIT|lab/i);
    expect(t("spine.tipBlurb", "en")).toMatch(/Living Device|lab|cert|path|Make Chip|Predict/i);
  });
});

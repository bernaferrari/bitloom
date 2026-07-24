import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("stage narrative self-serves Support FAQ progress on Living Device", () => {
  it("deep-links progress FAQ beside stage story copy", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-stage-narrative-support-faq/);
    expect(app).toMatch(/stage\.narrativeSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(app).toMatch(/data-stage-narrative/);
    expect(t("stage.narrativeSupport", "en")).toMatch(/Support FAQ|stage|Living Device/i);
    expect(t("stage.narrativeSupport", "pt-BR")).toMatch(/FAQ de Suporte|estágio|Dispositivo Vivo/i);
  });
});

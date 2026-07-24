import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("Demand Dial Living Device panel self-serves Support FAQ progress", () => {
  it("keeps ease/raise and deep-links progress FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-demand-support-faq/);
    expect(app).toMatch(/living\.demandSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(app).toMatch(/data-demand-ease/);
    expect(app).toMatch(/data-demand-raise/);
    expect(t("living.demandSupport", "en")).toMatch(/Support FAQ|Demand Dial|Living Device/i);
    expect(t("living.demandSupport", "pt-BR")).toMatch(/FAQ de Suporte|demanda|Dispositivo Vivo/i);
  });
});

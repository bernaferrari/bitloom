import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Why fallback explanation i18n", () => {
  it("localizes engine-missing explain summary", () => {
    expect(app).toMatch(/why\.fallbackSummary/);
    expect(app).toMatch(/why\.fallbackNoProbe/);
    expect(app).not.toMatch(/is currently \$\{val\}/);
    expect(t("why.fallbackSummary", "pt-BR")).toMatch(/proveniência|drivers|sim/i);
    expect(t("why.fallbackSummary", "pt-BR")).not.toBe(t("why.fallbackSummary", "en"));
    expect(t("why.fallbackNoProbe", "pt-BR")).toMatch(/sonda|sim/i);
  });
});

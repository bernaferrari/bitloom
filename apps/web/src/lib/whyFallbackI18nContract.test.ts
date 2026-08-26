import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Why fallback explanation i18n", () => {
  it("localizes engine-missing explain summary", () => {
    expect(t("why.fallbackSummary", "pt-BR")).toMatch(/proveniência|drivers|sim/i);
    expect(t("why.fallbackSummary", "pt-BR")).not.toBe(t("why.fallbackSummary", "en"));
    expect(t("why.fallbackNoProbe", "pt-BR")).toMatch(/sonda|sim/i);
  });
});

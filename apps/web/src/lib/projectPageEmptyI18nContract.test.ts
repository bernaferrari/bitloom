import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("project page empty/missing i18n", () => {
  it("routes empty-circuit and missing-local copy through i18n", () => {
    expect(t("project.emptyCircuitBody", "pt-BR")).toMatch(/circuito|projeto/i);
    expect(t("project.missingLocalBody", "pt-BR")).toMatch(/local|backup/i);
    expect(t("project.emptyCircuitBody", "en")).toMatch(/circuit/i);
  });
});

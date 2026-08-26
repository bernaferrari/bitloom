import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("project crash retry i18n", () => {
  it("returns localized retry actions for EN and pt-BR", () => {
    const en = t("project.retry", "en");
    const pt = t("project.retry", "pt-BR");

    expect(en).toMatch(/try|retry/i);
    expect(pt).toMatch(/^Tentar de novo/);
    expect(pt).not.toBe(en);
  });
});

import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause tip surfaces Support FAQ", () => {
  it("EN + pt-BR pause tip blurb mentions Support / Suporte", () => {
    const en = t("pause.tipBlurb", "en");
    const pt = t("pause.tipBlurb", "pt-BR");
    expect(en.toLowerCase()).toMatch(/support/);
    expect(en.toLowerCase()).toMatch(/faq|softlock|backup/);
    expect(pt.toLowerCase()).toMatch(/suporte/);
    expect(pt).not.toBe(en);
    expect(t("pause.tipGoal", "en").length).toBeGreaterThan(5);
  });
});

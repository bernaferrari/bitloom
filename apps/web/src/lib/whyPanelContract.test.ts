import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Why / causal explain stranger surface", () => {
  it("exposes Why panel empty state, ask CTA, and explanation hooks via i18n", () => {
    expect(t("why.title", "pt-BR")).not.toBe(t("why.title", "en"));
    expect(t("why.empty", "en").length).toBeGreaterThan(5);
    expect(t("why.emptyTip", "pt-BR").length).toBeGreaterThan(5);
  });
});

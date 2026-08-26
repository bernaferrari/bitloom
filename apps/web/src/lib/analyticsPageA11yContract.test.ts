import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("analytics page a11y/i18n", () => {
  it("localizes the Studio kicker in EN and pt-BR", () => {
    expect(t("analytics.studioLabel", "en")).not.toBe("analytics.studioLabel");
    expect(t("analytics.studioLabel", "pt-BR")).not.toBe("analytics.studioLabel");
    expect(t("analytics.studioLabel", "pt-BR")).not.toBe(t("analytics.studioLabel", "en"));
  });
});

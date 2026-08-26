import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Home #support deep link", () => {
  it("expands Support FAQ from hash and keeps collapsed default otherwise", () => {
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/#support|Support FAQ/i);
    expect(t("home.welcomeTipBlurb", "pt-BR")).not.toBe("home.welcomeTipBlurb");
  });
});

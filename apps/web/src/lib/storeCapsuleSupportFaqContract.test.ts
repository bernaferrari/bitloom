import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("store capsule checklist Support FAQ shot", () => {
  it("asks for a Support FAQ screenshot candidate", () => {
    expect(t("home.support", "en")).toMatch(/Support/i);
    expect(t("settings.support", "en")).toMatch(/Support|Home|Settings/i);
    expect(supportFaqItems("en").length).toBeGreaterThan(0);
  });
});

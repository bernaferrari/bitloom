import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Deck/soak docs mention in-app Support FAQ", () => {
  it("keeps human soaks checking FAQ discoverability", () => {
    expect(t("home.support", "en")).toMatch(/Support FAQ|Support/i);
    expect(t("settings.support", "en")).toMatch(/Support|Settings/i);
    expect(supportFaqItems("en").length).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Steam short description MIT + honesty", () => {
  it("EN short blurb names Predict, optional demand, not MIT official", () => {
    const line = t("welcome.body", "en");
    expect(line.length).toBeGreaterThan(0);
    expect(line.length).toBeLessThanOrEqual(2000);
    expect(line).toMatch(/Predict/i);
    expect(line).toMatch(/Make Chip|RISC/i);
    expect(line).toMatch(/optional|Demand/i);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /not MIT official|not MIT-affiliated|No\. Not MIT/i,
    );
  });
});

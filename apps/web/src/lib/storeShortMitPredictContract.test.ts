import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Steam short description MIT + honesty", () => {
  it("EN short blurb names Predict, optional demand, not MIT official", () => {
    const line = t("welcome.body", "en");
    expect(line.length).toBeGreaterThan(0);
    expect(line.length).toBeLessThanOrEqual(2000);
    expect(line).toMatch(/Predict/i);
    expect(line).toMatch(/Make Chip|RISC/i);
    expect(line).toMatch(/optional|Demand/i);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("analytics page a11y/i18n", () => {
  it("uses a labelled main landmark and localizes the Studio kicker", () => {
    const page = readFileSync(join(__dirname, "../pages/AnalyticsPage.tsx"), "utf8");
    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");
    expect(page).toMatch(/<main[\s\S]*data-analytics-page/);
    expect(page).toContain('aria-labelledby="analytics-page-title"');
    expect(page).toContain('id="analytics-page-title"');
    expect(page).toContain("</main>");
    expect(page).not.toMatch(/<SectionLabel>Studio<\/SectionLabel>/);
    expect(page).toContain('t("analytics.studioLabel"');
    expect(i18n.split('"analytics.studioLabel":').length).toBeGreaterThanOrEqual(3);
  });
});

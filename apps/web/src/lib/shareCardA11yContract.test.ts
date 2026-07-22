import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("share card a11y", () => {
  it("labels the share/export panel as a region", () => {
    const src = readFileSync(join(__dirname, "../editor/ShareCard.tsx"), "utf8");
    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");
    expect(src).toContain('data-share-card');
    expect(src).toContain('role="region"');
    expect(src).toContain('t("share.panelAria", locale())');
    expect(i18n).toContain('"share.panelAria"');
    expect(i18n.split('"share.panelAria":').length).toBeGreaterThanOrEqual(3);
  });
});

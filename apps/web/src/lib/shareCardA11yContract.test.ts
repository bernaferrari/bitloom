import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("share card a11y", () => {
  it("labels the share/export panel as a region", () => {

    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");

    expect(i18n).toContain('"share.panelAria"');
    expect(i18n.split('"share.panelAria":').length).toBeGreaterThanOrEqual(3);
  });
});

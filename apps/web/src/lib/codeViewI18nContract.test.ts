import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("code view i18n/a11y", () => {
  it("localizes CODE fallback and exposes a region landmark", () => {
    const view = readFileSync(join(__dirname, "../editor/CodeView.tsx"), "utf8");
    const i18n = readFileSync(join(__dirname, "i18n.ts"), "utf8");
    expect(view).not.toMatch(/\?\?\s*"CODE"/);
    expect(view).toContain('t("code.titleFallback", locale())');
    expect(view).toContain('role="region"');
    expect(i18n).toContain('"code.titleFallback"');
    expect(i18n.split('"code.titleFallback":').length).toBeGreaterThanOrEqual(3);
  });
});

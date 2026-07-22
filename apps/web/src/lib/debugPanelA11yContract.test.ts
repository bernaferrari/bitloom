import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("debug panel a11y", () => {
  it("labels the floating debug panel as a region", () => {
    const src = readFileSync(join(__dirname, "../editor/DebugPanel.tsx"), "utf8");
    expect(src).toContain('role="region"');
    expect(src).toContain('aria-labelledby="debug-panel-title"');
    expect(src).toContain('id="debug-panel-title"');
    expect(src).toContain('t("debug.title"');
  });
});

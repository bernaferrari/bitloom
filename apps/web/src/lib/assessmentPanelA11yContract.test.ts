import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("assessment panel a11y", () => {
  it("exposes a labelled region for exam/practice panels", () => {
    const src = readFileSync(join(__dirname, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(src).toMatch(/<section[\s\S]*data-assessment=\{mode\(\)\}/);
    expect(src).toContain('role="region"');
    expect(src).toContain('aria-labelledby="assessment-panel-title"');
    expect(src).toContain('id="assessment-panel-title"');
    expect(src).toContain("</section>");
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("mission panel a11y", () => {
  it("labels the quest/mission panel region with its title", () => {
    const src = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    expect(src).toContain("data-mission-panel");
    expect(src).toContain('role="region"');
    expect(src).toContain('aria-labelledby="mission-panel-title"');
    expect(src).toContain('id="mission-panel-title"');
  });
});


import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("predict-before-test integrity", () => {
  it("first-row reveal is gated behind a failed structure check", () => {
    const src = readFileSync(join(__dirname, "MissionPanel.tsx"), "utf8");
    expect(src).toMatch(/data-pred-hint/);
    expect(src).toMatch(/effectiveCheck\(\)!\.ok === false|effectiveCheck\(\) && effectiveCheck\(\)!\.ok === false/);
    expect(src).not.toMatch(/Reveal first-row answer \(practice only/);
  });
});

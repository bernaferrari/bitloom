import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const analytics = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");
const project = readFileSync(join(here, "../pages/ProjectPage.tsx"), "utf8");

describe("analytics + project page tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches local telemetry and project recovery", () => {
    expect(analytics).toMatch(/data-analytics-tip/);
    expect(analytics).toMatch(/analytics\.tip/);
    expect(analytics).toMatch(/data-crash-log/);
    expect(analytics).toMatch(/data-crash-log-tip/);
    expect(analytics).toMatch(/analytics\.crashLogTip/);
    expect(project).toMatch(/data-studio-crash/);
    expect(project).toMatch(/data-studio-crash-tip/);
    expect(project).toMatch(/project\.crashTip/);
    expect(project).toMatch(/data-studio-crash-tip/);
    expect(project).toMatch(/data-project-empty-tip/);
  });
});

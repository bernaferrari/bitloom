
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("clear toast primary Next", () => {
  it("demotes Keep reviewing and hides key tip under primary coach", () => {
    expect(app).toMatch(/data-keep-reviewing/);
    expect(app).toMatch(/data-next-mission/);
    // Keep reviewing is not cs-btn primary
    const i = app.indexOf("data-keep-reviewing");
    const chunk = app.slice(i - 200, i + 120);
    expect(chunk).not.toMatch(/cs-btn cs-btn--sm w-full/);
    expect(app).toMatch(/data-keyboard-tip/);
    expect(app).toMatch(/!hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
    expect(app).toMatch(/!clearedToast\(\)/);
  });
});

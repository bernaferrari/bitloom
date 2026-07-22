import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("crash banner + studio mode tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches crash recovery and clean/perf/stay modes", () => {
    expect(home).toMatch(/data-home-crash/);
    expect(home).toMatch(/data-home-crash-tip/);
    expect(home).toMatch(/home\.crashTip/);
    expect(app).toMatch(/data-settings-studio-tip/);
    expect(app).toMatch(/settings\.studioTipGoal/);
    expect(app).toMatch(/settings\.studioTipBlurb/);
    expect(app).toMatch(/data-settings-clean/);
    expect(app).toMatch(/data-settings-perf/);
    expect(app).toMatch(/data-settings-stay-clear/);
  });
});

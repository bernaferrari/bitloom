import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("clear + unlock pedagogy tips", () => {
  it("blink stays dock-quiet while tip has truth", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.truth).toMatch(/Y|NOT|~/i);
  });

  it("app stamps MIT rule on clear and next unlock", () => {
    expect(app).toMatch(/data-mission-cleared-toast/);
    expect(app).toMatch(/data-clear-tip/);
    expect(app).toMatch(/data-clear-tip-truth/);
    expect(app).toMatch(/data-clear-tip-blurb/);
    expect(app).toMatch(/data-next-unlock/);
    expect(app).toMatch(/data-next-unlock-tip/);
    expect(app).toMatch(/data-next-unlock-tip-goal/);
    expect(app).toMatch(/data-next-unlock-tip-place/);
  });
});

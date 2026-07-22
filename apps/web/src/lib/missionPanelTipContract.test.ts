import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("mission panel predict + blueprint tips", () => {
  it("keeps first-hour dock calm while tips exist", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.truth).toMatch(/Y|NOT|~/i);
  });

  it("panel teaches on predict lock and static cert notes", () => {
    expect(panel).toMatch(/notTipForMission/);
    expect(panel).toMatch(/data-pred-coach/);
    expect(panel).toMatch(/data-pred-tip/);
    expect(panel).toMatch(/data-pred-tip-goal/);
    expect(panel).toMatch(/data-pred-tip-truth/);
    expect(panel).toMatch(/data-blueprint-answer/);
    expect(panel).toMatch(/data-blueprint-tip/);
    expect(panel).toMatch(/data-blueprint-tip-goal/);
    expect(panel).toMatch(/mission\.blueprintTipGoal/);
    expect(panel).toMatch(/mission\.blueprintTipBlurb/);
  });
});

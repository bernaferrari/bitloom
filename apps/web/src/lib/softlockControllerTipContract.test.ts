import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("softlock escape + controller once tip", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("settings and pad tip are stranger-safe", () => {
    expect(app).toMatch(/data-settings-reset-progress/);
    expect(app).toMatch(/data-settings-softlock/);
    expect(app).toMatch(/data-settings-softlock-tip/);
    expect(app).toMatch(/settings\.softlockTipGoal/);
    expect(app).toMatch(/settings\.softlockTipBlurb/);
    expect(app).toMatch(/resetLocalProgress/);
    expect(app).toMatch(/data-controller-tip/);
    expect(app).toMatch(/data-controller-tip-once/);
    expect(app).toMatch(/data-controller-tip-dismiss/);
    expect(app).toMatch(/circuit-studio\.padTip/);
    expect(app).toMatch(/chrome\.controllerTipBlurb/);
  });
});

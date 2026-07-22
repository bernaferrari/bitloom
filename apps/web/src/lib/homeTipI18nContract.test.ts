import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const analytics = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");

const KEYS = [
  "home.welcomeTipGoal",
  "home.welcomeTipBlurb",
  "home.loopTipGoal",
  "home.loopTipBlurb",
  "home.crashTip",
  "home.examTip",
  "home.delayedTip",
  "home.pathDelayedTip",
  "analytics.tip",
  "analytics.crashLogTip",
] as const;

describe("home + analytics tip i18n", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("localizes home stranger tips EN+pt-BR", () => {
    for (const key of KEYS) {
      expect(t(key, "en").length).toBeGreaterThan(8);
      expect(t(key, "pt-BR").length).toBeGreaterThan(8);
      expect(t(key, "pt-BR")).not.toEqual(t(key, "en"));
    }
    expect(home).toMatch(/home\.welcomeTipGoal/);
    expect(home).toMatch(/home\.loopTipBlurb/);
    expect(home).toMatch(/home\.crashTip/);
    expect(home).toMatch(/home\.examTip/);
    expect(home).toMatch(/home\.delayedTip/);
    expect(home).toMatch(/home\.pathDelayedTip/);
    expect(analytics).toMatch(/analytics\.tip/);
    expect(analytics).toMatch(/analytics\.crashLogTip/);
    expect(home).not.toMatch(/First hour = place/);
    expect(analytics).not.toMatch(/Local telemetry only/);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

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

  });
});

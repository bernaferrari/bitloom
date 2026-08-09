import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

const KEYS = [
  "coach.liveFaceTip",
  "share.tipGoal",
  "share.tipBlurb",
  "banner.offlineTip",
  "banner.viewerTip",
  "settings.deckTipGoal",
  "settings.deckTipBlurb",
  "settings.backupTipGoal",
  "settings.backupTipBlurb",
  "settings.softlockTipGoal",
  "settings.softlockTipBlurb",
  "settings.studioTipGoal",
  "settings.studioTipBlurb",
] as const;

describe("stranger tip i18n", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("localizes high-traffic stranger tips EN+pt-BR", () => {
    for (const key of KEYS) {
      expect(t(key, "en").length).toBeGreaterThan(8);
      expect(t(key, "pt-BR").length).toBeGreaterThan(8);
      expect(t(key, "pt-BR")).not.toEqual(t(key, "en"));
    }

  });
});

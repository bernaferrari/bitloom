import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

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
    expect(dock).toMatch(/coach\.liveFaceTip/);
    expect(share).toMatch(/share\.tipGoal/);
    expect(share).toMatch(/share\.tipBlurb/);
    expect(app).toMatch(/banner\.offlineTip/);
    expect(app).toMatch(/banner\.viewerTip/);
    expect(app).toMatch(/settings\.deckTipGoal/);
    expect(app).toMatch(/settings\.backupTipBlurb/);
    expect(app).toMatch(/settings\.softlockTipGoal/);
    expect(app).toMatch(/settings\.studioTipBlurb/);
    expect(dock).not.toMatch(/Toggle inputs on the face/);
    expect(share).not.toMatch(/no silent Steam Cloud yet/);
  });
});

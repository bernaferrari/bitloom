import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { seedForMissionId } from "./missionSeed";
import { livingLabForMission } from "./domainLivingLabs";

const KEYS = [
  "rail.compactSupport",
  "mission.masterySupport",
  "settings.achievementsSupport",
  "home.pathDelayedTipSupport",
  "settings.deckTipSupport",
  "settings.studioTipSupport",
  "settings.privacySupport",
  "exam.panelSupport",
  "mission.failCoachSupport",
  "settings.uiScaleSupport",
  "home.welcomeTipSupport",
  "status.componentCodeSource",
  "home.rebuildLabProject",
  "coach.seedRescueSupport",
  "coach.wireBridgeSupport",
] as const;

describe("Support chrome tips + specialty rebuild deep-link seeds", () => {
  it("Law:/Lei: on residual Support pointers; specialty rebuild resolves seeds", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("home.rebuildLabProject", "en")).toMatch(/closed-tool|specialty|lamps/i);
    expect(t("settings.achievementsSupport", "en")).toMatch(/mastery|not a store wall/i);

    for (const id of [
      "sf.tri-state",
      "sf.static-hazard",
      "sf.mealy-moore",
      "sf.branch-predict",
      "sf.open-drain",
      "sf.dynamic-hazard",
    ] as const) {
      const lab = livingLabForMission(id);
      expect(lab?.missionId, id).toBe(id);
      const seed = seedForMissionId(id, lab?.seed);
      expect(seed, id).toBeTruthy();
    }

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/rebuildMission/);
    expect(home).toMatch(/seedForMissionId\(rebuild/);
    expect(home).toMatch(/openLab\(/);
    expect(home).toMatch(/livingLabForMission/);
  });
});

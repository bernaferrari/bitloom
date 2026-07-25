import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ACHIEVEMENTS, achievementsForMission } from "./achievements";
import { achievementCopy } from "./achievementCopy";
import { t } from "./i18n";

const root = join(__dirname, "../../../..");

describe("specialty elective achievements + exam rebuild multi-lab copy", () => {
  it("maps hazard/bus/predict desks to local achievements with PT + Steam map ids", () => {
    expect(achievementsForMission("sf.static-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.dynamic-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.static-0-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.tri-state")).toContain("bus_discipline");
    expect(achievementsForMission("sf.open-drain")).toContain("bus_discipline");
    expect(achievementsForMission("sf.noise-fanout")).toContain("bus_discipline");
    expect(achievementsForMission("sf.branch-predict")).toContain("predict_ctrl");
    expect(achievementsForMission("sf.mealy-moore")).toContain("fsm_pulse");

    for (const id of ["hazard_sense", "bus_discipline", "predict_ctrl"] as const) {
      expect(ACHIEVEMENTS.some((a) => a.id === id), id).toBe(true);
      const row = ACHIEVEMENTS.find((a) => a.id === id)!;
      expect(row.blurb).toMatch(/Living Device/);
      const pt = achievementCopy(id, "pt-BR", row);
      expect(pt.blurb).toMatch(/Dispositivo Vivo/);
      expect(pt.title.length).toBeGreaterThan(3);
    }

    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    const ids = map.achievements.map((a: { local_id: string }) => a.local_id);
    expect(ids).toEqual(expect.arrayContaining(["hazard_sense", "bus_discipline", "predict_ctrl"]));
    const bridge = readFileSync(join(__dirname, "steamBridge.ts"), "utf8");
    expect(bridge).toMatch(/ACH_HAZARD_SENSE/);
    expect(bridge).toMatch(/ACH_BUS_DISCIPLINE/);
    expect(bridge).toMatch(/ACH_PREDICT_CTRL/);

    for (const key of [
      "exam.rebuildLabsGoal",
      "exam.rebuildLabsBlurb",
      "exam.resultFailBlurb",
      "home.syllabusTeaser",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
      expect(en, key).toMatch(/hazard|tri-state|Mealy|predict|elective/i);
    }
  });
});

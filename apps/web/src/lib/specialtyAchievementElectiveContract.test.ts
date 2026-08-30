import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, achievementsForMission } from "./achievements";
import { achievementCopy } from "./achievementCopy";
import { t } from "./i18n";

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
      expect(
        ACHIEVEMENTS.some((a) => a.id === id),
        id,
      ).toBe(true);
      const row = ACHIEVEMENTS.find((a) => a.id === id)!;
      expect(row.blurb).toMatch(/Living Device/);
      const pt = achievementCopy(id, "pt-BR", row);
      expect(pt.blurb).toMatch(/eletiva|placa/i);
      expect(pt.title.length).toBeGreaterThan(3);
    }

    expect(ACHIEVEMENTS.map((a) => a.id)).toEqual(
      expect.arrayContaining(["hazard_sense", "bus_discipline", "predict_ctrl"]),
    );

    for (const key of [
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
    expect(t("exam.rebuildLabsGoal", "en")).toBe("Rebuild weak domains");
    expect(t("exam.rebuildLabsGoal", "pt-BR")).toBe("Reconstruir domínios fracos");
  });
});

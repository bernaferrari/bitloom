import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";
import { achievementsForMission } from "./achievements";

describe("achievements FAQ + store name specialty mastery unlocks", () => {
  it("EN/PT FAQ and desktop pack cite Glitch/Bus/Control hazard sense", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "achievements")!;
      expect(row.a.length).toBeGreaterThan(550);
      expect(row.a).toMatch(/Living Device|Dispositivo Vivo/);
      expect(row.a).toMatch(/hazard|glitch|barramento|bus|predict|preditor|tri-state/i);
      if (locale === "en") {
        expect(row.a).toMatch(/^Law:/);
        expect(row.a).toMatch(/Glitch sense|Bus discipline|Control hazard sense/);
        expect(row.a).toMatch(/offline|Core lab PASS|grey is curriculum/i);
      } else {
        expect(row.a).toMatch(/^Lei:/);
        expect(row.a).toMatch(
          /Senso de glitch|Disciplina de barramento|Senso de hazard de controle|preditor/i,
        );
        expect(row.a).toMatch(/Lab central OK|currículo restante/i);
      }
    }
    expect(achievementsForMission("sf.static-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.tri-state")).toContain("bus_discipline");
    expect(achievementsForMission("sf.branch-predict")).toContain("predict_ctrl");
  });
});

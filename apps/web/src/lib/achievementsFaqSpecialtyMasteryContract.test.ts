import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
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
        expect(row.a).toMatch(/Senso de glitch|Disciplina de barramento|Senso de hazard de controle|preditor/i);
        expect(row.a).toMatch(/Lab central OK|currículo restante/i);
      }
    }
    expect(achievementsForMission("sf.static-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.tri-state")).toContain("bus_discipline");
    expect(achievementsForMission("sf.branch-predict")).toContain("predict_ctrl");

    const root = join(__dirname, "../../../..");
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/Glitch sense|Bus discipline|Control hazard sense/);
    expect(pt).toMatch(/Senso de glitch|Disciplina de barramento|preditor/i);
    const store = readFileSync(join(root, "apps/desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/hazard|bus discipline|branch-predict|specialty mastery/i);
  });
});

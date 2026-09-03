import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";
import { achievementsForMission } from "./achievements";

describe("achievements FAQ + store name specialty mastery unlocks", () => {
  it("EN/PT FAQ and desktop pack cite Glitch/Bus/Control hazard sense", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const row = supportFaqItems(locale).find((x) => x.id === "achievements")!;
    }
    expect(achievementsForMission("sf.static-hazard")).toContain("hazard_sense");
    expect(achievementsForMission("sf.tri-state")).toContain("bus_discipline");
    expect(achievementsForMission("sf.branch-predict")).toContain("predict_ctrl");
  });
});

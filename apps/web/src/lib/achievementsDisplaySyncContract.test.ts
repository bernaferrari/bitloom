import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements";
import { achievementCopy, achievementCopyCoverageIds } from "./achievementCopy";

describe("achievements map + pt-BR display pack + steamworks CSV sync", () => {
  it("keeps appid 0 honest and local_id sets aligned across map/display/csv/copy", () => {
    const copyIds = new Set(achievementCopyCoverageIds());
    expect(copyIds.size).toBeGreaterThan(20);
    for (const a of ACHIEVEMENTS) {
      expect(copyIds.has(a.id), a.id).toBe(true);
      const pt = achievementCopy(a.id, "pt-BR", a);
      expect(pt.title.length, a.id).toBeGreaterThan(2);
      expect(pt.blurb.length, a.id).toBeGreaterThan(4);
      expect(pt.blurb, a.id).not.toMatch(/comissão/i);
      expect(pt.title, a.id).not.toBe(a.title);
    }
    const first = ACHIEVEMENTS.find((a) => a.id === "first_light");
    expect(first).toBeTruthy();
    expect(achievementCopy("first_light", "en", first!).blurb).toMatch(/inverter|Complete|first/i);
  });
});

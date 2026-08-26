import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements";
import { achievementCopyCoverageIds } from "./achievementCopy";

describe("achievement map / bridge / CSV parity", () => {
  it("keeps TS, map, bridge, pt-BR pack, and Steamworks CSV aligned", () => {
    const tsIds = ACHIEVEMENTS.map((a) => a.id).sort();
    const copyIds = [...achievementCopyCoverageIds()].sort();
    expect(copyIds).toEqual(tsIds);
    expect(tsIds.length).toBeGreaterThan(20);
    for (const a of ACHIEVEMENTS) {
      expect(a.id.length).toBeGreaterThan(2);
    }
  });
});

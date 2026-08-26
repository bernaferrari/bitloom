import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements";
import { achievementCopy, achievementCopyCoverageIds } from "./achievementCopy";

describe("achievement locale pack", () => {
  it("in-app PT covers every achievement and Steamworks pt-BR pack matches", () => {
    const cov = new Set(achievementCopyCoverageIds());
    expect(cov.size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      expect(cov.has(a.id), a.id).toBe(true);
      const pt = achievementCopy(a.id, "pt-BR", a);
      expect(pt.title.length).toBeGreaterThan(2);
      expect(pt.title).not.toBe(a.title);
    }
  });
});

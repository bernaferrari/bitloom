import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { isCacheCoachMission } from "./cacheCoach";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("living cache tag-hit lab (memory hierarchy pedagogy)", () => {
  it("wires HIT = TAG_EQ ∧ VALID on Living Device before static cache desk", () => {
    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.tag-hit");
    expect(cap).toBeTruthy();
    expect(cap!.scaffold).toBe("living");
    expect(cap!.domainId).toBe("memory_systems");
    expect(cap!.goal).toMatch(/TAG_EQ|VALID|HIT/);
    expect(`${cap!.desire} ${cap!.blurb}`).toMatch(/Living Device/i);
    expect(cap!.rows.some((r) => r.out.HIT === "1")).toBe(true);
    expect(seedForMissionId("sf.tag-hit")).toBe("tag-hit");
    expect(isCacheCoachMission("sf.tag-hit")).toBe(true);

    const mem = livingLabsForWeakDomains(["memory_systems"])[0];
    expect(mem.missionId).toMatch(/tag-hit|mem-bit|rom|cache/);

    expect(notTipForMission("sf.tag-hit", "en")?.blurb).toMatch(/Living Device/i);
    expect(notTipForMission("sf.tag-hit", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/tag-hit/);
    expect(seeds).toMatch(/HIT = TAG_EQ/);
    expect(seeds).toMatch(/Living Device/);

    const cache = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cache-hit");
    if (cache?.relatedIds) {
      expect(cache.relatedIds).toContain("sf.tag-hit");
    }
  });
});

import { describe, expect, it } from "vitest";
import { createStudioCampaignHelpers } from "./studioCampaignHelpers";

describe("studioCampaignHelpers", () => {
  it("merges mission progress with campaign and live completions", () => {
    const helpers = createStudioCampaignHelpers({
      completedMissions: () => ["sf.and"],
    });
    const merged = helpers.mergedCompletedIds(["sf.or"]);
    expect(merged).toContain("sf.and");
    expect(merged).toContain("sf.or");
  });

  it("deduplicates repeated ids across stores", () => {
    const helpers = createStudioCampaignHelpers({
      completedMissions: () => ["sf.blink", "sf.blink"],
    });
    const merged = helpers.mergedCompletedIds(["sf.blink"]);
    expect(merged.filter((id) => id === "sf.blink")).toHaveLength(1);
  });

  it("reports campaign unlocks without extra ids", () => {
    const helpers = createStudioCampaignHelpers({ completedMissions: () => [] });
    const camp = helpers.campaignForUnlocks();
    expect(Array.isArray(camp.completed)).toBe(true);
    expect(typeof camp.certificationComplete).toBe("boolean");
  });
});

import { describe, expect, it, beforeEach } from "vitest";
import {
  chooseArchitecturePath,
  defaultCampaign,
  loadCampaign,
  saveCampaign,
  setCampaignDifficulty,
} from "./campaignPaths";

describe("setCampaignDifficulty", () => {
  beforeEach(() => {
    if (typeof localStorage !== "undefined") localStorage.clear();
    saveCampaign(defaultCampaign());
  });

  it("updates difficulty and keeps pathId", () => {
    chooseArchitecturePath("riscv", "standard");
    const next = setCampaignDifficulty("hardline");
    expect(next.pathId).toBe("riscv");
    expect(next.difficulty).toBe("hardline");
    expect(loadCampaign().difficulty).toBe("hardline");
    setCampaignDifficulty("gentle");
    expect(loadCampaign().difficulty).toBe("gentle");
  });
});

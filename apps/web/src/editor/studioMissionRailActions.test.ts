import { describe, expect, it } from "vitest";
import { nextPathDifficulty, cyclePathDifficultyStatus } from "./studioMissionRailActions";
import {
  railFirstSessionSupportTopic,
  railFreePlaySupportTopic,
  railGlossarySupportTopic,
  railPathHandoffSupportTopic,
} from "./studioMissionRailView";

describe("studio mission rail actions", () => {
  it("cycles gentle → standard → hardline → gentle", () => {
    expect(nextPathDifficulty("gentle")).toBe("standard");
    expect(nextPathDifficulty("standard")).toBe("hardline");
    expect(nextPathDifficulty("hardline")).toBe("gentle");
    expect(nextPathDifficulty(undefined)).toBe("gentle");
  });

  it("reports the localized difficulty title", () => {
    expect(cyclePathDifficultyStatus("en", "standard")).toContain("Standard");
  });

  it("routes prelude support topics", () => {
    expect(railFreePlaySupportTopic()).toBe("emptyEndgame");
    expect(railFirstSessionSupportTopic()).toBe("softlock");
    expect(railPathHandoffSupportTopic()).toBe("pathChoice");
    expect(railGlossarySupportTopic()).toBe("mit");
  });
});

import { describe, expect, it } from "vitest";
import { buildMissionReadinessModel } from "./missionReadinessModel";
import { emptyMastery } from "../../lib/mastery";

describe("mission readiness model", () => {
  it("keeps empty free-play readiness deterministic", () => {
    const model = buildMissionReadinessModel({
      mission: null,
      completedMissionIds: [],
      campaign: { completed: [], certificationComplete: false },
      locale: "en",
      mastery: emptyMastery(),
      missionCheckOk: false,
      gateReadiness: 0,
      campaignEpoch: 2,
      effectiveRequirePrediction: false,
      lastFailTrace: null,
    });
    expect(model.track).toBeNull();
    expect(model.pathMode).toBeNull();
    expect(model.failTrace).toBeNull();
    expect(model.mastery).toHaveLength(5);
  });

  it("preserves a failed mission trace only for the active failed mission", () => {
    const model = buildMissionReadinessModel({
      mission: {
        id: "sf.seq",
        skillIds: ["g1.bool.and_or"],
        domainId: "sequential_timing",
        difficulty: 3,
      } as never,
      completedMissionIds: [],
      campaign: { completed: [], certificationComplete: false },
      locale: "en",
      mastery: emptyMastery(),
      missionCheckOk: false,
      gateReadiness: 40,
      campaignEpoch: 1,
      effectiveRequirePrediction: true,
      lastFailTrace: { missionId: "sf.seq", row: 1, inn: { A: "1" }, outs: ["Y"] },
    });
    expect(model.failTrace).toEqual({ row: 1, inputs: { A: "1" }, outputs: ["Y"] });
    expect(model.sequentialTip).toBe(true);
    expect(model.gateReadiness).toBeNull();
  });
});

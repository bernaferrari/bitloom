import { describe, expect, it } from "vitest";
import { missionById, MISSIONS } from "../../lib/missions";
import { planMissionCompletion } from "./missionCompletionPlan";

describe("mission completion planning", () => {
  it("merges progress before selecting the certification successor", () => {
    const mission = missionById("sf.blink");
    if (!mission) throw new Error("fixture mission missing");
    const plan = planMissionCompletion({
      mission,
      beforeCompleted: [],
      completedAfter: [mission.id],
      campaign: { completed: [], certificationComplete: false },
      locale: "en",
      catalogIds: MISSIONS.map((entry) => entry.id),
      takeaway: "Predict, then build",
      offerFold: false,
    });

    expect(plan.completedForSync).toContain("sf.blink");
    expect(plan.campaign.certificationComplete).toBe(false);
    expect(plan.nextId).toBe("sf.and");
    expect(plan.clearedToast.nextId).toBe("sf.and");
    expect(plan.clearedToast.takeaway).toBe("Predict, then build");
  });

  it("does not invent a next mission when the teaching spine is complete", () => {
    const mission = missionById("sf.rv32i-sum");
    if (!mission) throw new Error("fixture mission missing");
    const completed = MISSIONS.map((entry) => entry.id);
    const plan = planMissionCompletion({
      mission,
      beforeCompleted: completed,
      completedAfter: completed,
      campaign: { completed, certificationComplete: true, pathId: "logic_only" },
      locale: "en",
      catalogIds: completed,
      takeaway: "",
      offerFold: true,
    });

    expect(plan.nextId).toBeUndefined();
    expect(plan.clearedToast.spineDone).toBe(true);
    expect(plan.nextUnlockToast?.message).toMatch(/spine/i);
  });
});

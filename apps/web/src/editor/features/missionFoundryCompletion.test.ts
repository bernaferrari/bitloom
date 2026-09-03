import { describe, expect, it } from "vitest";
import { missionById } from "../../lib/missions";
import type { MissionFoundryPorts } from "./missionFoundryCompletion";
import { runMissionFoundryCompletion } from "./missionFoundryCompletion";

function ports(overrides: Partial<MissionFoundryPorts> = {}): {
  value: MissionFoundryPorts;
  blocked: { count: number };
  celebrated: { count: number };
  saved: { count: number };
} {
  const blocked = { count: 0 };
  const celebrated = { count: 0 };
  const saved = { count: 0 };
  return {
    blocked,
    celebrated,
    saved,
    value: {
      locale: "en",
      projectId: "p1",
      hierarchyOk: true,
      hierarchyMessage: "",
      cmosSatisfied: true,
      cmosToast: "open CMOS depth",
      completedBefore: [],
      markComplete: (id) => ({ completed: [id] }),
      persistCompleted: () => undefined,
      setStatus: () => undefined,
      markOnboard: () => undefined,
      loadCampaign: () => ({ completed: [], certificationComplete: false }),
      catalogIds: ["sf.blink", "sf.and"],
      takeaway: "",
      offerFold: false,
      stageToastVisible: false,
      saveCampaign: () => {
        saved.count += 1;
      },
      onCertificationComplete: () => undefined,
      bumpCampaign: () => undefined,
      syncResearch: () => undefined,
      syncUnlocks: () => undefined,
      setClearedToast: () => undefined,
      nudgeDemand: () => undefined,
      completeMastery: () => undefined,
      applyOwnership: () => undefined,
      grantAchievements: () => undefined,
      boardBudget: () => ({ gates: 2, wires: 1, delay: 1 }),
      playClearChime: () => undefined,
      underBudget: () => true,
      recordGhost: () => null,
      applyBlocked: () => {
        blocked.count += 1;
      },
      setGhostToast: () => undefined,
      setStageToast: () => undefined,
      setStageToastUnlocks: () => undefined,
      setStageToastNextId: () => undefined,
      setLabHint: () => undefined,
      persistLabHint: () => undefined,
      markStageDelay: () => undefined,
      setNextUnlockToast: () => undefined,
      setClearNextLabId: () => undefined,
      schedule: () => undefined,
      celebrate: () => {
        celebrated.count += 1;
      },
      stopCelebrate: () => undefined,
      trackComplete: () => undefined,
      completeStudy: () => undefined,
      ...overrides,
    },
  };
}

describe("runMissionFoundryCompletion", () => {
  it("applies the blocked view and does not persist progress", () => {
    const mission = missionById("sf.blink");
    if (!mission) throw new Error("fixture mission missing");
    const saved: string[] = [];
    const bag = ports({
      hierarchyOk: false,
      hierarchyMessage: "too many gates",
      persistCompleted: (ids) => saved.push(...ids),
    });
    runMissionFoundryCompletion(mission, bag.value);
    expect(bag.blocked.count).toBe(1);
    expect(bag.saved.count).toBe(0);
    expect(saved).toEqual([]);
    expect(bag.celebrated.count).toBe(0);
  });

  it("saves the campaign and celebrates after a clear", () => {
    const mission = missionById("sf.blink");
    if (!mission) throw new Error("fixture mission missing");
    const bag = ports();
    runMissionFoundryCompletion(mission, bag.value);
    expect(bag.blocked.count).toBe(0);
    expect(bag.saved.count).toBe(1);
    expect(bag.celebrated.count).toBe(1);
  });

  it("invokes the product hook only after a successful clear", () => {
    const mission = missionById("sf.blink");
    if (!mission) throw new Error("fixture mission missing");
    const cleared: string[] = [];
    const bag = ports({ onSuccess: (clearedMission) => cleared.push(clearedMission.id) });
    runMissionFoundryCompletion(mission, bag.value);
    expect(cleared).toEqual(["sf.blink"]);

    const blocked = ports({
      hierarchyOk: false,
      onSuccess: (clearedMission) => cleared.push(clearedMission.id),
    });
    runMissionFoundryCompletion(mission, blocked.value);
    expect(cleared).toEqual(["sf.blink"]);
  });
});

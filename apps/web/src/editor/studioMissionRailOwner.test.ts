import { describe, expect, it } from "vitest";
import { createStudioMissionRailSnapshot } from "./studioMissionRailOwner";

describe("studio mission rail leftover", () => {
  it("marks first-session visible only before onboard and assemble coach", () => {
    const visible = createStudioMissionRailSnapshot({
      locale: "en",
      mission: null,
      demandLevel: 1,
      demand: { level: 1 },
      device: { lamps: [] },
      simulationRunning: false,
      demandSatisfied: false,
      guide: null,
      completedMissions: [],
      tourStep: 0,
      onboard: { done: false },
      onboardComplete: false,
      hasPrimaryCoach: false,
      showFullRail: false,
      delayedPathReady: false,
      labHint: null,
      readinessVisible: false,
      readinessModel: { ready: false },
      pathChoiceNeeded: false,
      examPassed: false,
      glossaryTerms: [],
      glossaryFocus: null,
      celebrateActive: false,
      epoch: 0,
      check: null,
      mastery: {},
      ownership: {},
      prediction: {},
      predictionLocked: false,
      blueprintMode: false,
    });
    expect(visible.firstSession.visible).toBe(true);
    expect(visible.freePlay.firstLightComplete).toBe(false);
  });

  it("completes first light and hides first-session when onboard is done", () => {
    const snap = createStudioMissionRailSnapshot({
      locale: "en",
      mission: { id: "sf.and" },
      demandLevel: 2,
      demand: { level: 2 },
      device: { lamps: [] },
      simulationRunning: true,
      demandSatisfied: true,
      guide: { goal: "g", blurb: "b", kind: "k" },
      completedMissions: ["sf.blink"],
      tourStep: 1,
      onboard: { done: true },
      onboardComplete: true,
      hasPrimaryCoach: false,
      showFullRail: true,
      delayedPathReady: true,
      labHint: { stageId: "s", stepId: "sf.and" },
      readinessVisible: true,
      readinessModel: { ready: true },
      pathChoiceNeeded: true,
      examPassed: true,
      glossaryTerms: [{ term: "AND" }],
      glossaryFocus: { term: "AND" },
      celebrateActive: true,
      epoch: 3,
      check: { ok: true },
      mastery: { m: 1 },
      ownership: { o: 1 },
      prediction: { Y: "1" },
      predictionLocked: true,
      blueprintMode: false,
    });
    expect(snap.firstSession.visible).toBe(false);
    expect(snap.freePlay.firstLightComplete).toBe(true);
    expect(snap.pathHandoff.visible).toBe(true);
    expect(snap.host.celebrateActive).toBe(true);
  });
});

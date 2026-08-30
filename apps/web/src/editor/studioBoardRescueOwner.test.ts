import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { FIRST_HOUR_SOFTLOCK_TIP } from "../lib/firstHour";
import { createStudioBoardRescueOwner } from "./studioBoardRescueOwner";

function stubRescuePorts(
  overrides: Partial<Parameters<typeof createStudioBoardRescueOwner>[0]> = {},
): Parameters<typeof createStudioBoardRescueOwner>[0] {
  return {
    locale: "en",
    empty: false,
    clearedToast: false,
    blueprintMode: false,
    missionScaffold: undefined,
    insideModule: false,
    onPlaceStarter: () => undefined,
    onLeaveModule: () => undefined,
    onOpenSupport: () => undefined,
    setInspectorTab: () => undefined,
    setRightPanelOpen: () => undefined,
    setRightOpen: () => undefined,
    setStatus: () => undefined,
    achievement: null,
    ghostText: null,
    celebrating: false,
    fanfare: "clear",
    fanfareKicker: "ok",
    totalCleared: 2,
    mission: null,
    missionTitle: "",
    celebrationBudget: "free",
    ghostBest: null,
    nextLabLabel: null,
    nextUnlockTitle: null,
    stuckOpen: false,
    hasPrimaryCoach: false,
    seedNeeded: false,
    tip: null,
    openNextLab: () => undefined,
    seedMission: () => undefined,
    rescueVisible: false,
    missionId: null,
    codeMode: false,
    wireReady: false,
    staticReview: false,
    bossStatic: false,
    recommendedType: null,
    predictionRequired: false,
    bindingReady: false,
    recommended: null,
    choosePlaceType: () => undefined,
    findCode: () => undefined,
    editCode: () => undefined,
    focusBlueprint: () => undefined,
    focusPrediction: () => undefined,
    ...overrides,
  };
}

describe("studio Living Device rescue leftover", () => {
  it("uses the cleared-toast title when no mission is active", () => {
    const ports = createStudioBoardRescueOwner(stubRescuePorts());
    expect(ports.celebrationTitle).toBe(t("toast.levelCleared", "en"));
    expect(ports.emptyVisible).toBe(false);
    expect(ports.blueprint).toBe(false);
    expect(ports.seed.softlockTip).toBe(FIRST_HOUR_SOFTLOCK_TIP);
  });

  it("marks blueprint desks and hides empty chrome while a clear toast is up", () => {
    const ports = createStudioBoardRescueOwner(
      stubRescuePorts({
        empty: true,
        clearedToast: true,
        blueprintMode: false,
        missionScaffold: "blueprint",
      }),
    );
    expect(ports.emptyVisible).toBe(false);
    expect(ports.blueprint).toBe(true);
  });

  it("opens the quest rail before focusing the blueprint answer", () => {
    const events: string[] = [];
    const ports = createStudioBoardRescueOwner(
      stubRescuePorts({
        setInspectorTab: (tab) => events.push(tab),
        setRightPanelOpen: (open) => events.push(`open:${open}`),
      }),
    );
    ports.onFocusBlueprint();
    expect(events).toEqual(["mission", "open:true"]);
  });

  it("does not arm a build when the document is unbound", () => {
    const events: string[] = [];
    const ports = createStudioBoardRescueOwner(
      stubRescuePorts({
        bindingReady: false,
        recommended: "C-AND",
        choosePlaceType: (typeId) => events.push(typeId),
      }),
    );
    ports.onArmBuild();
    expect(events).toEqual([]);
  });

  it("arms the recommended part when the document is bound", () => {
    const events: string[] = [];
    const ports = createStudioBoardRescueOwner(
      stubRescuePorts({
        bindingReady: true,
        recommended: "C-AND",
        choosePlaceType: (typeId) => events.push(typeId),
        setStatus: (message) => events.push(message),
      }),
    );
    ports.onArmBuild();
    expect(events[0]).toBe("C-AND");
    expect(events[1]).toContain("AND");
  });

  it("opens prediction on the quest rail", () => {
    const events: string[] = [];
    const ports = createStudioBoardRescueOwner(
      stubRescuePorts({
        setRightOpen: (open) => events.push(`right:${open}`),
        setInspectorTab: (tab) => events.push(tab),
        setStatus: (message) => events.push(message),
      }),
    );
    ports.onOpenPrediction();
    expect(events[0]).toBe("right:true");
    expect(events[1]).toBe("mission");
    expect(events[2]).toBe(t("status.questPickY", "en"));
  });
});

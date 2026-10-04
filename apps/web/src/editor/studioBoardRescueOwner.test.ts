import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { FIRST_HOUR_SOFTLOCK_TIP } from "../lib/firstHour";
import { createStudioBoardRescueOwner } from "./studioBoardRescueOwner";
import { createBoardRescueSurfaceProps } from "./boardRescueSurfaceModel";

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
  it.each(
    ["sf.counter4", "sf.counter-display", "sf.score-controls"].flatMap((missionId) =>
      [false, true].map((celebrating) => [missionId, celebrating] as const),
    ),
  )(
    "keeps inherited factory fanfare out of the Score stage %s (celebrating=%s)",
    (missionId, celebrating) => {
      const ports = createStudioBoardRescueOwner(
        stubRescuePorts({
          playMetadata: { experience: "play", playMachine: "score" },
          missionId,
          ghostText: "Matched ghost · 20g/50n/τ8",
          nextUnlockTitle: "Factory path unlocked",
          celebrating,
          ghostBest: { gates: 20, wires: 50, delay: 8 },
          nextLabLabel: "Unrelated lab",
        }),
      );
      const progress = createBoardRescueSurfaceProps(ports).progress;
      expect(progress.ghost).toBeNull();
      expect(progress.celebration).toBeNull();
      expect(progress.nextUnlock).toBeNull();
    },
  );

  it.each([
    ["sf.counter4", { experience: "play" }],
    ["sf.and", { experience: "play", playMachine: "score" }],
    ["sf.counter4", { experience: "studio", playMachine: "score" }],
  ])(
    "preserves genuine foundry success notices for %s without active Play Score ownership",
    (missionId, playMetadata) => {
      const input = stubRescuePorts({
        missionId: String(missionId),
        playMetadata: playMetadata as Readonly<Record<string, string>>,
        ghostText: "Matched ghost",
        nextUnlockTitle: "Next foundry lab",
      });
      const progress = createBoardRescueSurfaceProps(createStudioBoardRescueOwner(input)).progress;
      expect(progress.ghost?.text).toBe("Matched ghost");
      expect(progress.nextUnlock).not.toBeNull();
      const celebration = createBoardRescueSurfaceProps(
        createStudioBoardRescueOwner({ ...input, celebrating: true }),
      ).progress.celebration;
      expect(celebration).not.toBeNull();
    },
  );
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

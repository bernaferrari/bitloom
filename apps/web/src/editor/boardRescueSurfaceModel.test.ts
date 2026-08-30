import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  boardCelebration,
  boardGhostToast,
  boardSeedRescue,
  celebrationNextLabLabel,
  createBoardRescueSurfaceProps,
} from "./boardRescueSurfaceModel";

describe("Living Device rescue surface model", () => {
  it("hides celebration until the Living Device is celebrating", () => {
    expect(
      boardCelebration({
        locale: "en",
        celebrating: false,
        fanfare: "clear",
        fanfareKicker: "kicker",
        totalCleared: 3,
        title: "title",
        budget: "budget",
        ghostBest: null,
        nextLabLabel: null,
      }),
    ).toBeNull();
  });

  it("uses the bridge-holds kicker for a clear fanfare", () => {
    const celebration = boardCelebration({
      locale: "en",
      celebrating: true,
      fanfare: "clear",
      fanfareKicker: "ignored",
      totalCleared: 3,
      title: "AND",
      budget: "1g",
      ghostBest: { gates: 1, wires: 2, delay: 3 },
      nextLabLabel: "next",
    });
    expect(celebration?.kicker).toBe(`${t("toast.bridgeHolds", "en")} · 3 missions cleared`);
    expect(celebration?.ghostBest).toContain("1");
  });

  it("hides the ghost toast while celebrating", () => {
    expect(boardGhostToast("ghost", true, "en")).toBeNull();
    expect(boardGhostToast("ghost", false, "en")?.text).toBe("ghost");
  });

  it("hides seed rescue when a primary coach already owns the Living Device", () => {
    expect(
      boardSeedRescue({
        locale: "en",
        stuckOpen: false,
        hasPrimaryCoach: true,
        needed: true,
        mission: null,
        missionTitle: "",
        softlockTip: "tip",
      }),
    ).toBeNull();
  });

  it("formats the next-lab beat label", () => {
    const label = celebrationNextLabLabel("sf.or", { beat: 2, beats: 4, theme: "ALU" }, "OR", "en");
    expect(label).toContain("OR");
    expect(label).toContain("ALU");
  });

  it("assembles rescue surface props from compact ports", () => {
    const props = createBoardRescueSurfaceProps({
      locale: "en",
      emptyVisible: true,
      blueprint: false,
      insideModule: false,
      onPlaceStarter: () => undefined,
      onLeaveModule: () => undefined,
      onOpenSupport: () => undefined,
      onFocusBlueprint: () => undefined,
      achievement: { id: "a1", title: "First gate" },
      ghostText: null,
      fanfare: "clear",
      totalCleared: 3,
      fanfareKicker: "",
      celebrationTitle: "",
      celebrationBudget: "",
      ghostBest: null,
      nextLabLabel: null,
      nextUnlockTitle: null,
      clearedToast: false,
      seed: {
        stuckOpen: false,
        hasPrimaryCoach: false,
        needed: false,
        mission: null,
        missionTitle: "",
        softlockTip: "",
      },
      tip: null,
      onOpenNextLab: () => undefined,
      onSeedMission: () => undefined,
      rescueVisible: true,
      missionId: "sf.and",
      codeMode: false,
      wireReady: true,
      staticReview: false,
      bossStatic: false,
      recommendedType: "C-AND",
      predictionRequired: false,
      onOpenPrediction: () => undefined,
      onArmBuild: () => undefined,
    });
    expect(props.empty.visible).toBe(true);
    expect(props.progress.celebration).toBeNull();
    expect(props.progress.achievement?.id).toBe("a1");
    expect(props.progress.achievementKicker).toBe(t("rail.achievement", "en"));
    expect(props.rescue.visible).toBe(true);
    expect(props.rescue.recommendedType).toBe("C-AND");
  });
});

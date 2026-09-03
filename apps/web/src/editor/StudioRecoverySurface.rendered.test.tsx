import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { emptyStuck } from "../lib/steamBridge";
import { StudioRecoverySurface, type StudioRecoverySurfaceProps } from "./StudioRecoverySurface";
import { missionById } from "../lib/missions";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function props(overrides: Partial<StudioRecoverySurfaceProps> = {}): StudioRecoverySurfaceProps {
  const action = vi.fn();
  return {
    locale: "en",
    mission: () => null,
    completedMissions: () => [],
    storedCompletedMissions: () => [],
    stuckOpen: () => false,
    stuckState: () => emptyStuck(),
    clearedToast: () => null,
    missionClearedModel: () => null,
    stageToast: () => "Boolean foundations complete",
    stageToastUnlocks: () => ["MUX"],
    stageToastNextId: () => "sf.and",
    nextStageBeat: () => ({ beat: 2, beats: 4, theme: "datapath" }),
    stageNextTitle: () => "Build AND",
    nextLabLabel: () => null,
    supportTopic: () => "softlock",
    notTip: () => null,
    missionCheck: () => null,
    lastFailureHasOutputs: () => false,
    collapseVisible: () => false,
    collapseModel: () => ({
      kind: null,
      title: "Failure",
      message: null,
      coach: "",
      questHint: "",
      budgetFail: false,
      failRow: null,
      failInputs: null,
      failOutputs: [],
      notTip: null,
      cmosForgeAvailable: false,
      board: { gates: 0, wires: 0, delay: 0 },
      factory: { label: "Factory", total: 0, capacity: 0, blurb: "" },
      focusLabel: "Auto",
      budget: null,
    }),
    desktopInfo: () => null,
    keyboardTip: () => false,
    gamepadConnected: () => false,
    controllerTip: () => false,
    deckMode: () => false,
    pausedStudio: () => false,
    quitConfirm: () => false,
    celebrate: () => false,
    bossPhase: () => "living",
    primaryAssembleCoach: () => false,
    focusPref: () => "auto",
    coreLabPassed: () => false,
    actions: {
      onAction: action,
      onOpenSupport: action,
      onFoldModule: action,
      onNextMission: action,
      onEnterFreePlay: action,
      onKeepReviewing: action,
      onRestoreSeed: action,
      onOpenQuest: action,
      onOpenPrediction: action,
      onOpenWhy: action,
      onOpenNextLab: action,
      onResetProgress: action,
      onDismissStuck: action,
      onOpenProgressSupport: action,
      onStartNext: action,
      onOpenDeckSupport: action,
      onDismissKeyboardTip: action,
      onDismissControllerTip: action,
      onResume: action,
      onOpenKeymap: action,
      onOpenSettings: action,
      onQuitConfirmChange: action,
      onOpenQuestLock: action,
      onOpenQuestHint: action,
      onFocusWhy: action,
      onFocusPredict: action,
      onFocusCmosForge: action,
      onCycleFocus: action,
    },
    ...overrides,
  };
}

describe("StudioRecoverySurface", () => {
  it("renders stage recovery and routes support/progression actions", () => {
    const onOpenProgressSupport = vi.fn();
    const onStartNext = vi.fn();
    rendered = renderSolid(() => (
      <StudioRecoverySurface
        {...props({
          actions: {
            ...props().actions,
            onOpenProgressSupport,
            onStartNext,
          },
        })}
      />
    ));
    expect(rendered.container.querySelector("[data-stage-toast]")).not.toBeNull();
    (
      rendered.container.querySelector("[data-stage-toast-tip-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-stage-toast-go]") as HTMLButtonElement).click();
    expect(onOpenProgressSupport).toHaveBeenCalledOnce();
    expect(onStartNext).toHaveBeenCalledOnce();
  });

  it("loads and routes the post-boss coach only when its policy makes it visible", async () => {
    const onAction = vi.fn();
    rendered = renderSolid(() => (
      <StudioRecoverySurface
        {...props({
          mission: () => missionById("sf.blink") ?? null,
          actions: { ...props().actions, onAction },
        })}
      />
    ));

    await vi.waitFor(
      () => {
        expect(rendered?.container.querySelector("[data-postboss-coach]")).not.toBeNull();
      },
      { timeout: 5_000 },
    );
    rendered?.container.querySelector<HTMLButtonElement>("[data-postboss-cta]")?.click();
    expect(onAction).toHaveBeenCalledOnce();
  });
});

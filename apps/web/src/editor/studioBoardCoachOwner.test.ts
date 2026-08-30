import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { createStudioBoardCoachOwner } from "./studioBoardCoachOwner";

function stubCoachPorts(
  overrides: Partial<Parameters<typeof createStudioBoardCoachOwner>[0]> = {},
): Parameters<typeof createStudioBoardCoachOwner>[0] {
  return {
    locale: "en",
    missionId: null,
    scaffold: null,
    kind: null,
    bossPhase: "living",
    cmosOpen: false,
    implLevel: "gate",
    wireBridgeVisible: false,
    tip: null,
    onRunWireBridge: () => undefined,
    onOpenSupport: () => undefined,
    empty: false,
    primaryNext: null,
    hierarchyBlock: null,
    armedName: null,
    paused: false,
    tool: "select",
    foundryModules: [],
    armedId: null,
    armedRef: null,
    onPrimary: () => undefined,
    hasSelection: false,
    foldSelected: () => undefined,
    setStatus: () => undefined,
    onArmModule: () => undefined,
    wallMeter: null,
    onStamp: () => undefined,
    onChain: () => undefined,
    sequentialVisible: false,
    sequentialLevel: 0,
    labelsRequired: false,
    edges: [],
    timing: null,
    onDistributeClock: () => undefined,
    onStepEdge: () => undefined,
    onTick: () => undefined,
    completedCount: 0,
    onOpenFoundry: () => undefined,
    labCoach: {
      missionId: null,
      completedCount: 0,
      onStatus: () => undefined,
      onApplyBoard: () => undefined,
    },
    pathChoiceNeeded: false,
    onContinuePath: () => undefined,
    onShowPaths: () => undefined,
    ...overrides,
  };
}

describe("studio Living Device coach leftover", () => {
  it("hints instead of folding when nothing is selected", () => {
    const events: string[] = [];
    const ports = createStudioBoardCoachOwner(
      stubCoachPorts({
        hasSelection: false,
        foldSelected: () => events.push("fold"),
        setStatus: (message) => events.push(message),
      }),
    );
    ports.onFold();
    expect(events).toEqual([t("status.hierarchyFoldHint", "en")]);
  });

  it("folds the selection when parts are selected", () => {
    const events: string[] = [];
    const ports = createStudioBoardCoachOwner(
      stubCoachPorts({
        hasSelection: true,
        foldSelected: () => events.push("fold"),
      }),
    );
    ports.onFold();
    expect(events).toEqual(["fold"]);
  });

  it("marks the static boss desk only for the living-to-static finale", () => {
    expect(
      createStudioBoardCoachOwner(
        stubCoachPorts({
          missionId: "sf.gate1-boss",
          bossPhase: "static",
        }),
      ).bossStatic,
    ).toBe(true);
    expect(
      createStudioBoardCoachOwner(
        stubCoachPorts({
          missionId: "sf.gate1-boss",
          bossPhase: "living",
        }),
      ).bossStatic,
    ).toBe(false);
  });

  it("shows the foundry floor once five labs are cleared", () => {
    expect(
      createStudioBoardCoachOwner(stubCoachPorts({ completedCount: 4 })).foundryFloorVisible,
    ).toBe(false);
    expect(
      createStudioBoardCoachOwner(stubCoachPorts({ completedCount: 5 })).foundryFloorVisible,
    ).toBe(true);
  });

  it("asks for a clock when the sequential coach needs one", () => {
    const events: string[] = [];
    const ports = createStudioBoardCoachOwner(
      stubCoachPorts({
        setStatus: (message) => events.push(message),
      }),
    );
    ports.onAddClock();
    expect(events).toEqual([t("status.placeClockRegister", "en")]);
  });
});

import { describe, expect, it } from "vitest";
import {
  coachModeOverlay,
  coachPathDecision,
  createBoardCoachSurfaceProps,
} from "./boardCoachModel";
import { uiText as t } from "../lib/i18n";

describe("Living Device coach overlays", () => {
  it("prefers stamp mode when a foundry module is armed", () => {
    const mode = coachModeOverlay("ALU", false, "wire", "en");
    expect(mode?.kind).toBe("stamp");
  });

  it("hides the path decision until a choice is required", () => {
    expect(coachPathDecision(false, "en")).toBeNull();
    expect(coachPathDecision(true, "en")?.continueLabel).toBeTruthy();
  });

  it("localizes foundry-floor chrome and hides primary when the Living Device is empty", () => {
    const props = createBoardCoachSurfaceProps({
      locale: "en",
      missionId: "sf.and",
      scaffold: null,
      kind: null,
      bossStatic: false,
      cmosOpen: false,
      wireBridgeVisible: false,
      tip: null,
      onRunWireBridge: () => undefined,
      onOpenSupport: () => undefined,
      empty: true,
      primaryNext: { verb: "Place", label: "AND", detail: "gate" },
      hierarchyBlock: null,
      armedName: null,
      paused: false,
      tool: "select",
      foundryModules: [],
      armedId: null,
      armedRef: null,
      onPrimary: () => undefined,
      onFold: () => undefined,
      onArmModule: () => undefined,
      wallMeter: null,
      onStamp: () => undefined,
      onChain: () => undefined,
      sequentialVisible: false,
      sequentialLevel: 0,
      labelsRequired: false,
      edges: [],
      timing: null,
      onAddClock: () => undefined,
      onDistributeClock: () => undefined,
      onStepEdge: () => undefined,
      onTick: () => undefined,
      foundryFloorVisible: true,
      onOpenFoundry: () => undefined,
      labCoach: { missionId: "sf.and" },
      pathChoiceNeeded: false,
      onContinuePath: () => undefined,
      onShowPaths: () => undefined,
    });
    expect(props.overlays.primary).toBeNull();
    expect(props.sequential.missionId).toBe("sf.and");
    expect(props.foundryFloor.label).toBe(t("status.foundryFloorBtn", "en"));
    expect(props.foundryFloor.visible).toBe(true);
  });
});

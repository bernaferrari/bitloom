import { describe, expect, it } from "vitest";
import {
  floorDefaultColor,
  floorDefaultName,
  floorZLabel,
  isActiveLens,
  isEarlyVizLens,
  predGateAttr,
  showMissionCoach,
} from "./canvasMissionOverlayModel";

describe("canvas mission overlay leftovers", () => {
  it("keeps pred-gate, coach visibility, lens stage, and floor defaults", () => {
    expect(predGateAttr(true)).toBe("1");
    expect(
      showMissionCoach({
        requirePrediction: true,
        predictionLocked: false,
        checkPassed: false,
        completed: false,
      }),
    ).toBe(true);
    expect(
      showMissionCoach({
        requirePrediction: true,
        predictionLocked: true,
        checkPassed: false,
        completed: false,
      }),
    ).toBe(false);
    expect(isEarlyVizLens(1)).toBe(true);
    expect(isEarlyVizLens(3)).toBe(false);
    expect(floorDefaultName()).toBe("Logic");
    expect(floorDefaultColor()).toBe("#38bdf8");
    expect(floorZLabel(undefined)).toBe("z=0");
    expect(isActiveLens("logic", "logic")).toBe(true);
  });
});

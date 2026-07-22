
import { describe, expect, it } from "vitest";
import { missionById } from "./missions";
import {
  recommendedPlaceType,
  scaffoldMissingTaughtGate,
  needsBuildRescue,
  shouldArmWireAfterPlace,
  canAwardMissionClear,
  shouldAcceptPlaceGesture,
} from "./firstHour";

describe("build rescue for I/O scaffolds", () => {
  it("recommends AND for sf.and and detects missing gate", () => {
    const m = missionById("sf.and")!;
    expect(recommendedPlaceType(m, [])).toBe("C-AND");
    const io = [
      { typeId: "C-INPUT" },
      { typeId: "C-INPUT" },
      { typeId: "C-OUTPUT" },
    ];
    expect(scaffoldMissingTaughtGate(m, io)).toBe(true);
    expect(
      needsBuildRescue({ mission: m, components: io, predictionLocked: false }),
    ).toBe(true);
    expect(scaffoldMissingTaughtGate(m, [...io, { typeId: "C-AND" }])).toBe(false);
    expect(recommendedPlaceType(m, [...io, { typeId: "C-AND" }])).toBeNull();
  });

  it("half-add sequences XOR then AND before wire", () => {
    const m = missionById("sf.half-add")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(shouldArmWireAfterPlace(m, "C-XOR", [{ typeId: "C-XOR" }])).toBe(false);
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-AND");
    expect(
      shouldArmWireAfterPlace(m, "C-AND", [{ typeId: "C-XOR" }, { typeId: "C-AND" }]),
    ).toBe(true);
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }, { typeId: "C-AND" }])).toBeNull();
  });

  it("recommends MUX2 until placed", () => {
    expect(recommendedPlaceType(missionById("sf.mux21"), [])).toBe("C-MUX2");
    expect(shouldArmWireAfterPlace(missionById("sf.mux21"), "C-MUX2", [{ typeId: "C-MUX2" }])).toBe(
      true,
    );
  });

  it("full-add sequences XOR→AND→OR before wire", () => {
    const m = missionById("sf.full-add")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    const oneXor = [{ typeId: "C-XOR" }];
    expect(recommendedPlaceType(m, oneXor)).toBe("C-XOR");
    const twoXor = [{ typeId: "C-XOR" }, { typeId: "C-XOR" }];
    expect(recommendedPlaceType(m, twoXor)).toBe("C-AND");
    const gates = [
      { typeId: "C-XOR" },
      { typeId: "C-XOR" },
      { typeId: "C-AND" },
      { typeId: "C-AND" },
      { typeId: "C-OR" },
    ];
    expect(recommendedPlaceType(m, gates)).toBeNull();
    expect(shouldArmWireAfterPlace(m, "C-OR", gates)).toBe(true);
    expect(shouldArmWireAfterPlace(m, "C-XOR", oneXor)).toBe(false);
  });

  it("clears rescue once taught gate exists", () => {
    const m = missionById("sf.and")!;
    expect(
      needsBuildRescue({
        mission: m,
        components: [{ typeId: "C-AND" }],
        predictionLocked: true,
        failCount: 3,
      }),
    ).toBe(false);
  });

  it("dedupes pointer+mouse place gestures", () => {
    expect(shouldAcceptPlaceGesture(100, 0, 100)).toBe(true);
    expect(shouldAcceptPlaceGesture(150, 100, 100)).toBe(false);
    expect(shouldAcceptPlaceGesture(210, 100, 100)).toBe(true);
  });

  it("does not award clear without prediction lock", () => {
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        predictionLocked: false,
        structureOk: true,
      }),
    ).toBe(false);
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        predictionLocked: true,
        structureOk: true,
      }),
    ).toBe(true);
    expect(
      canAwardMissionClear({
        requirePrediction: false,
        predictionLocked: false,
        structureOk: true,
      }),
    ).toBe(true);
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        predictionLocked: true,
        structureOk: false,
      }),
    ).toBe(false);
  });
});

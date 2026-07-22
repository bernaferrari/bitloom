
import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import {
  canAwardMissionClear,
  recommendedPlaceType,
  shouldArmWireAfterPlace,
  wireMagnetPx,
} from "./firstHour";
import { setPredLocked, setPredDraft, resetPredGate, getPredictionLocked } from "./predGate";

describe("first-light e2e contract", () => {
  it("place → wire arm → predict → structure clear", () => {
    resetPredGate();
    const m = missionById("sf.blink")!;
    const io = [
      { typeId: "C-INPUT" },
      { typeId: "C-OUTPUT" },
    ];
    expect(recommendedPlaceType(m, io)).toBe("C-NOT");

    const afterNot = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
      { id: "n", typeId: "C-NOT", x: 360, y: 260, label: "" },
      { id: "y", typeId: "C-OUTPUT", x: 520, y: 260, label: "Y" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-NOT", afterNot)).toBe(true);
    expect(wireMagnetPx("sf.blink")).toBeGreaterThanOrEqual(40);

    const wires = [
      {
        id: "w1",
        points: [
          { x: 228, y: 274 },
          { x: 360, y: 274 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 400, y: 274 },
          { x: 520, y: 274 },
        ],
      },
    ] as never[];

    // Prediction required before award
    setPredDraft({ Y: "1" });
    setPredLocked(false);
    const structure = checkMission(m, afterNot, wires);
    expect(structure.ok).toBe(true);
    expect(
      canAwardMissionClear({
        requirePrediction: m.requirePrediction,
        scaffold: m.scaffold,
        kind: m.kind,
        structureOk: structure.ok,
        predictionLocked: getPredictionLocked(),
      }),
    ).toBe(false);

    setPredLocked(true);
    expect(getPredictionLocked()).toBe(true);
    expect(
      canAwardMissionClear({
        requirePrediction: m.requirePrediction,
        scaffold: m.scaffold,
        kind: m.kind,
        structureOk: structure.ok,
        predictionLocked: true,
      }),
    ).toBe(true);
  });
});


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
    resetPredGate(true);
    const m = missionById("sf.blink")!;
    const io = [
      { typeId: "C-INPUT" },
      { typeId: "C-LED" },
    ];
    expect(recommendedPlaceType(m, io)).toBe("C-NOT");

    const afterNot = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
      { id: "n", typeId: "C-NOT", x: 360, y: 260, label: "" },
      { id: "y", typeId: "C-LED", x: 520, y: 260, label: "Y" },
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
    const awardOpts: {
      predictionLocked: boolean;
      structureOk: boolean;
      requirePrediction?: boolean;
      scaffold?: string;
      kind?: string;
    } = { structureOk: structure.ok, predictionLocked: getPredictionLocked() };
    if (m.requirePrediction !== undefined) awardOpts.requirePrediction = m.requirePrediction;
    if (m.scaffold !== undefined) awardOpts.scaffold = m.scaffold;
    if (m.kind !== undefined) awardOpts.kind = m.kind;
    expect(canAwardMissionClear(awardOpts)).toBe(false);

    setPredLocked(true);
    expect(getPredictionLocked()).toBe(true);
    awardOpts.predictionLocked = true;
    expect(canAwardMissionClear(awardOpts)).toBe(true);
  });
});

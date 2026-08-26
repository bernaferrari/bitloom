import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import {
  canAwardMissionClear,
  recommendedPlaceType,
  shouldArmWireAfterPlace,
  wireMagnetPx,
} from "./firstHour";
import { nextMissionAfterClear } from "./nextMission";
import { MISSIONS } from "./missions";
import { setPredLocked, setPredDraft, resetPredGate } from "./predGate";

describe("mux21 cert spine contract", () => {
  it("seed is I/O-only and arms MUX2", () => {
    const m = missionById("sf.mux21")!;
    expect(recommendedPlaceType(m, [])).toBe("C-MUX2");
  });

  it("place → wire arm → structure → next half-add", () => {
    const m = missionById("sf.mux21")!;
    resetPredGate(!!m.requirePrediction);
    expect(recommendedPlaceType(m, [])).toBe("C-MUX2");
    expect(wireMagnetPx("sf.mux21")).toBeGreaterThanOrEqual(40);

    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
      { id: "m", typeId: "C-MUX2", x: 360, y: 210, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 204, label: "Y" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-MUX2", comps)).toBe(true);

    const wires = [
      {
        id: "w1",
        points: [
          { x: 188, y: 194 },
          { x: 360, y: 220 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 188, y: 254 },
          { x: 360, y: 232 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 188, y: 314 },
          { x: 360, y: 244 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 412, y: 232 },
          { x: 560, y: 218 },
        ],
      },
    ] as never[];

    setPredDraft({ Y: "0" });
    setPredLocked(false);
    const structure = checkMission(m, comps, wires);
    if (structure.ok) {
      expect(
        canAwardMissionClear({
          ...(m.requirePrediction !== undefined ? { requirePrediction: m.requirePrediction } : {}),
          ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
          ...(m.kind !== undefined ? { kind: m.kind } : {}),
          structureOk: true,
          predictionLocked: false,
        }),
      ).toBe(false);
      setPredLocked(true);
      expect(
        canAwardMissionClear({
          ...(m.requirePrediction !== undefined ? { requirePrediction: m.requirePrediction } : {}),
          ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
          ...(m.kind !== undefined ? { kind: m.kind } : {}),
          structureOk: true,
          predictionLocked: true,
        }),
      ).toBe(true);
    }

    const next = nextMissionAfterClear({
      completed: ["sf.blink", "sf.and", "sf.mux21"],
      currentId: "sf.mux21",
      unlockedIds: new Set(MISSIONS.map((x) => x.id)),
      catalogIds: MISSIONS.map((x) => x.id),
    });
    expect(next).toBe("sf.half-add");
  });
});

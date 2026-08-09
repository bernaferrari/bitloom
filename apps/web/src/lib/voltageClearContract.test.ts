
import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, MISSIONS, checkMission } from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { canAwardMissionClear } from "./firstHour";

const STRONG =
  "0.4V is a valid 0 under VOL=0.5. 2.0V is invalid between thresholds. VOH=3.5 cannot meet VIH=4.0 — noise margin fails composition.";

describe("sf.voltage blueprint cert", () => {
  it("is static blueprint desk", () => {
    const m = missionById("sf.voltage")!;
    expect(m.kind).toBe("static_cert");
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(3);
    const live = checkMission(m, [], []);
    expect(live.ok).toBe(false);
    expect(live.message || "").toMatch(/Blueprint|static/i);
  });

  it("rejects freepass; accepts levels + composition answer", () => {
    const m = missionById("sf.voltage")!;
    expect(scoreBlueprintAnswer("valid 0 no", m.blueprint!).ok).toBe(false);
    expect(scoreBlueprintAnswer("0.4 invalid", m.blueprint!).ok).toBe(false);
    const strong = scoreBlueprintAnswer(STRONG, m.blueprint!);
    expect(strong.ok).toBe(true);
    expect(strong.hits.length).toBeGreaterThanOrEqual(3);
    expect(
      canAwardMissionClear({
        ...(m.requirePrediction !== undefined ? { requirePrediction: m.requirePrediction } : {}),
        ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
        ...(m.kind !== undefined ? { kind: m.kind } : {}),
        structureOk: true,
        predictionLocked: false,
      }),
    ).toBe(true);
  });

  it("next after voltage is fsm-door", () => {
    expect(
      nextMissionAfterClear({
        completed: [
          "sf.blink",
          "sf.and",
          "sf.mux21",
          "sf.half-add",
          "sf.full-add",
          "sf.cmp-eq",
          "sf.code-and",
          "sf.cmos-inv",
          "sf.or-static",
          "sf.voltage",
        ],
        currentId: "sf.voltage",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.fsm-door");
  });
});

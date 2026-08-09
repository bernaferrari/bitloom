
import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, MISSIONS, checkMission } from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { canAwardMissionClear } from "./firstHour";

describe("sf.or-static blueprint cert", () => {
  it("is static blueprint — no live circuit required", () => {
    const m = missionById("sf.or-static")!;
    expect(m.kind).toBe("static_cert");
    expect(m.scaffold).toBe("blueprint");
    expect(m.requirePrediction).toBe(false);
    expect(m.blueprint?.minPhrases).toBeGreaterThanOrEqual(2);
    // living checkMission path refuses blueprint static
    const r = checkMission(m, [], []);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Blueprint|static/i);
  });

  it("rejects freepass; accepts De Morgan design review", () => {
    const m = missionById("sf.or-static")!;
    expect(scoreBlueprintAnswer("0 or 1", m.blueprint!).ok).toBe(false);
    expect(scoreBlueprintAnswer("yes", m.blueprint!).ok).toBe(false);
    const strong = scoreBlueprintAnswer(
      "Y is 0 only when both are 0 (both zero). De Morgan dual: NOT(NOT A AND NOT B) — nand of nots.",
      m.blueprint!,
    );
    expect(strong.ok).toBe(true);
    // static cert can award without prediction lock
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

  it("next after or-static is voltage", () => {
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
        ],
        currentId: "sf.or-static",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.voltage");
  });
});


import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, MISSIONS, checkMission } from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { canAwardMissionClear } from "./firstHour";

const STRONG =
  "Combinational cannot remember a previous input — the door needs state/memory (a register memory history bit) so open depends on history, not A alone.";

describe("sf.fsm-door blueprint cert", () => {
  it("is blueprint reasoning about state", () => {
    const m = missionById("sf.fsm-door")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.kind).toBe("commission");
    expect(m.requirePrediction).toBe(false);
    const live = checkMission(m, [], []);
    expect(live.ok).toBe(false);
    expect(live.message || "").toMatch(/Blueprint|static/i);
  });

  it("rejects freepass; accepts state/memory answer", () => {
    const m = missionById("sf.fsm-door")!;
    expect(scoreBlueprintAnswer("state", m.blueprint!).ok).toBe(false);
    expect(scoreBlueprintAnswer("yes door", m.blueprint!).ok).toBe(false);
    const strong = scoreBlueprintAnswer(STRONG, m.blueprint!);
    expect(strong.ok).toBe(true);
    const awardOpts: {
      predictionLocked: boolean;
      structureOk: boolean;
      requirePrediction?: boolean;
      scaffold?: string;
      kind?: string;
    } = { structureOk: true, predictionLocked: false };
    if (m.requirePrediction !== undefined) awardOpts.requirePrediction = m.requirePrediction;
    if (m.scaffold !== undefined) awardOpts.scaffold = m.scaffold;
    if (m.kind !== undefined) awardOpts.kind = m.kind;
    expect(canAwardMissionClear(awardOpts)).toBe(true);
  });

  it("next after fsm-door is fsm-toggle", () => {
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
          "sf.fsm-door",
        ],
        currentId: "sf.fsm-door",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.fsm-toggle");
  });
});

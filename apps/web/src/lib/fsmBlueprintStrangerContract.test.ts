import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
  MISSIONS,
} from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { setPredDraft, setPredLocked, resetPredGate } from "./predGate";
import { canAwardMissionClear } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("FSM blueprint → living stranger path", () => {
  beforeEach(() => resetPredGate(true));

  it("fsm-door blueprint model answer scores and unlocks toggle", () => {
    const m = missionById("sf.fsm-door")!;
    expect(m.scaffold).toBe("blueprint");
    const ans = modelBlueprintAnswer(m.blueprint!);
    const r = scoreBlueprintAnswer(ans, m.blueprint!);
    expect(r.ok).toBe(true);
    expect(app).toMatch(/Thinking desk|empty\.thinkingDesk/);
    expect(panel).toMatch(/data-blueprint-help/);
    expect(panel).toMatch(/data-blueprint-model/);
    expect(panel).toMatch(/data-blueprint-submit/);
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

  it("fsm-toggle living T-FF awards clear when predicted", () => {
    const m = missionById("sf.fsm-toggle")!;
    setPredDraft({ Q: "0" });
    setPredLocked(true);
    const awardOpts: {
      predictionLocked: boolean;
      structureOk: boolean;
      requirePrediction?: boolean;
      scaffold?: string;
      kind?: string;
    } = { structureOk: true, predictionLocked: true };
    if (m.requirePrediction !== undefined) awardOpts.requirePrediction = m.requirePrediction;
    if (m.scaffold !== undefined) awardOpts.scaffold = m.scaffold;
    if (m.kind !== undefined) awardOpts.kind = m.kind;
    expect(canAwardMissionClear(awardOpts)).toBe(true);
    expect(m.requirePrediction).toBe(true);
    expect(panel).toMatch(/data-mission-domain/);
  });
});

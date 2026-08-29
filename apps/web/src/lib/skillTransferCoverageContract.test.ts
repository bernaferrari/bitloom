import { describe, expect, it } from "vitest";
import { GATE1_SKILLS } from "./foundryCurriculum";
import { missionById } from "./missions";
import { missionCopy } from "./missionCopy";

describe("skill transfer + reward copy", () => {
  it("every Gate-1 skill requires transfer mastery dim", () => {
    const missing = GATE1_SKILLS.filter((s) => !s.requiredDims.includes("transfer")).map(
      (s) => s.id,
    );
    expect(missing, missing.join(",")).toEqual([]);
  });

  it("mission rewards localize for pt-BR", () => {
    const m = missionById("sf.blink")!;
    expect(m.reward.length).toBeGreaterThan(3);
    const pt = missionCopy(m.id, "pt-BR", m);
    expect(pt.reward).toBeTruthy();
    expect(pt.reward).not.toBe(m.reward);
    expect(pt.reward!.toLowerCase()).toMatch(/cristaliza|inversor/);
    const and = missionById("sf.and")!;
    expect(missionCopy(and.id, "pt-BR", and).reward).toMatch(/AND|cristaliza/i);
  });
});

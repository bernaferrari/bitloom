
import { describe, expect, it } from "vitest";
import { missionById } from "./missions";

describe("RV track honesty", () => {
  it("build mission is scaffold not silicon claim", () => {
    const m = missionById("sf.rv32i-build")!;
    expect(m.title.toLowerCase()).toMatch(/assemble|scaffold/);
    expect((m.blurb + m.goal + m.hint).toLowerCase()).toMatch(/scaffold|core lab|label/);
    expect((m.blurb + m.goal).toLowerCase()).not.toMatch(/full gate-level rv32i core shipped/);
  });

  it("sum mission is run/core-lab proof", () => {
    const m = missionById("sf.rv32i-sum")!;
    expect(m.title.toLowerCase()).toMatch(/run|core/);
    expect((m.goal + m.blurb).toLowerCase()).toMatch(/core lab|sum|x5/);
  });

  it("explain mission is blueprint oral", () => {
    const m = missionById("sf.rv-explain")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint?.minPhrases).toBeGreaterThanOrEqual(4);
  });
});

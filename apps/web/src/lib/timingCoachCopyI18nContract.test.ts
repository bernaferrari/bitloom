import { describe, expect, it } from "vitest";
import { analyzeEdgeTiming } from "./foundryFloor";
import { localizeTimingCoach } from "./timingCoachCopy";

describe("timing coach copy i18n", () => {
  it("localizes empty-wave coach for pt-BR", () => {
    const raw = analyzeEdgeTiming([]);
    const pt = localizeTimingCoach(raw, "pt-BR");
    expect(pt.blurb).not.toEqual(raw.blurb);
    expect(pt.blurb).toMatch(/borda|setup|hold/i);
    expect(pt.chips[0]?.label).toMatch(/precisa|bordas|need/i);
    expect(localizeTimingCoach(raw, "en").blurb).toBe(raw.blurb);
  });
});

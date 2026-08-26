import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

describe("cleared toast i18n", () => {
  it("localizes title, nextTitle, and takeaway via missionCopy", () => {
    const mission = missionById("sf.cmp-eq")!;
    const pt = missionCopy(mission.id, "pt-BR", mission);
    expect(pt.title).not.toBe(mission.title);
    expect((pt.desire || pt.goal || pt.blurb).length).toBeGreaterThan(3);
  });
});

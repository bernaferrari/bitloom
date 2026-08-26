import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { notTipForMission, type NotTip } from "./notTip";

const ids = SIGNAL_FOUNDRY.map((capsule) => capsule.id);

function assertTip(t: NotTip, id: string) {
  expect(t.missionId, id).toBe(id);
  expect(t.title.length, id).toBeGreaterThan(2);
  expect(t.goal.length, id).toBeGreaterThan(2);
  expect(t.place.length, id).toBeGreaterThan(2);
  expect(t.truth.length, id).toBeGreaterThan(2);
  expect(t.blurb.length, id).toBeGreaterThan(4);
}

describe("notTip shape for UI surfaces", () => {
  it("every mission tip has missionId + title + pedagogy fields", () => {
    for (const id of ids) {
      const t = notTipForMission(id);
      expect(t, id).not.toBeNull();
      assertTip(t!, id);
    }
  });

  it("cmp-eq and pipe-hazard stay coachable", () => {
    assertTip(notTipForMission("sf.cmp-eq")!, "sf.cmp-eq");
    assertTip(notTipForMission("sf.pipe-hazard")!, "sf.pipe-hazard");
  });
});

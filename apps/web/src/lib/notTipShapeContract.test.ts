import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission, type NotTip } from "./notTip";

const here = dirname(fileURLToPath(import.meta.url));
const curriculum = readFileSync(join(here, "./foundryCurriculum.ts"), "utf8");
const ids = [...curriculum.matchAll(/id:\s*"(sf\.[^"]+)"/g)].map((m) => m[1]!);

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

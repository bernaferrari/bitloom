import { describe, expect, it } from "vitest";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("primary coach locks first-row outputs", () => {
  it("cert capsules with requirePrediction have named outputs", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const m = missionById(id);
      if (!m?.requirePrediction) continue;
      expect(m.outputs.length, id).toBeGreaterThan(0);
      expect(m.rows?.[0]?.out, id).toBeTruthy();
    }
  });
});

import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";

describe("spine lamp seeds", () => {
  it("cert + curriculum stage seeds expose LED/PIXEL lamps for Living Device", () => {
    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    const missing: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const seed = byId[id]?.seed;
      if (!seed || seed === "blank") continue;
      if (seedForMissionId(id, seed) !== seed && seedForMissionId(id) !== seed) {
        missing.push(id);
      }
    }
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.capsuleIds) {
        const seed = byId[id]?.seed;
        if (!seed || seed === "blank") continue;
        if (!seedForMissionId(id, seed) && !seedForMissionId(id)) missing.push(id);
      }
    }
    expect(missing, missing.join(", ")).toEqual([]);
  });
});

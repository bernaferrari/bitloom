import { describe, expect, it } from "vitest";
import { hasPrimaryAssembleCoach } from "./firstHour";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("primary assemble coach covers living MIT spine (stranger softlock)", () => {
  it("covers every living labPath capsule including boolean beat gaps", () => {
    for (const id of [
      "sf.or-cover",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
    ] as const) {
      expect(hasPrimaryAssembleCoach(id), id).toBe(true);
      expect(missionById(id)?.scaffold).toBe("living");
    }
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath ?? []) {
        const m = missionById(id);
        if (m?.scaffold === "living") {
          expect(hasPrimaryAssembleCoach(id), id).toBe(true);
        }
      }
    }
  });

  it("keeps Gate-1 first-light and static desks classified", () => {
    expect(hasPrimaryAssembleCoach("sf.blink")).toBe(true);
    expect(hasPrimaryAssembleCoach("sf.and")).toBe(true);
    // pure unknown id stays false
    expect(hasPrimaryAssembleCoach("sf.nope-not-real")).toBe(false);
    // cert list still mostly coached
    let living = 0;
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      if (missionById(id)?.scaffold === "living" && hasPrimaryAssembleCoach(id)) living++;
    }
    expect(living).toBeGreaterThan(8);
  });
});

import { describe, expect, it } from "vitest";
import {
  CERTIFICATION_CAPSULE_IDS,
  defaultCampaign,
  unlockedCapsuleIds,
} from "./campaignPaths";
import {
  defaultUnlockedCapsuleIds,
  isArchiveLab,
  isDistinctLab,
  DISTINCT_LABS,
} from "./distinctLabs";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("archive rail", () => {
  it("marks bulk electives archive but never cert or distinct", () => {
    expect(isArchiveLab("sf.blink")).toBe(false);
    expect(isArchiveLab("sf.and")).toBe(false);
    expect(isDistinctLab("sf.two-ff")).toBe(true);
    expect(isArchiveLab("sf.two-ff")).toBe(false);
    // Known reskin pattern
    expect(isArchiveLab("sf.haz-raw") || isArchiveLab("sf.chi-rq")).toBe(true);
  });

  it("default unlock set is much smaller than full unlock after cert", () => {
    const camp = {
      ...defaultCampaign(),
      completed: [...CERTIFICATION_CAPSULE_IDS],
      certificationComplete: true,
      pathId: "logic_only" as const,
    };
    const full = unlockedCapsuleIds(camp);
    const def = defaultUnlockedCapsuleIds(full);
    expect(full.size).toBeGreaterThan(def.size);
    expect(def.size).toBeLessThan(200);
    expect(def.size).toBeGreaterThan(20);
    // spine labs present
    expect(def.has("sf.alu-or")).toBe(true);
    expect(def.has("sf.blink")).toBe(true);
    // archive not in default
    for (const id of def) {
      expect(isArchiveLab(id), id).toBe(false);
    }
  });

  it("every stage labPath id is non-archive", () => {
    for (const st of CURRICULUM_STAGES) {
      for (const id of st.labPath) {
        expect(isArchiveLab(id), id).toBe(false);
      }
    }
    expect(DISTINCT_LABS.length).toBeGreaterThan(50);
  });
});

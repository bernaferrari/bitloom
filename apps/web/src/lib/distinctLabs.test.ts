import { describe, expect, it } from "vitest";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionById } from "./missions";
import {
  DISTINCT_LABS,
  distinctMasteryPath,
  distinctMasteryProgress,
  isDistinctLab,
  nextDistinctLab,
} from "./distinctLabs";

describe("distinctLabs", () => {
  it("keeps a focused unique set (not 1000 reskins)", () => {
    expect(DISTINCT_LABS.length).toBeGreaterThanOrEqual(40);
    expect(DISTINCT_LABS.length).toBeLessThanOrEqual(120);
    const ids = DISTINCT_LABS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every distinct id exists as a mission capsule", () => {
    const missing = DISTINCT_LABS.map((l) => l.id).filter((id) => !missionById(id));
    expect(missing, String(missing)).toEqual([]);
  });

  it("cert spine and stage lab paths are mostly distinct-backed", () => {
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      expect(isDistinctLab(id), id).toBe(true);
    }
    const pathIds = CURRICULUM_STAGES.flatMap((s) => s.labPath);
    const hit = pathIds.filter((id) => isDistinctLab(id)).length;
    expect(hit / pathIds.length).toBeGreaterThan(0.7);
  });

  it("mastery path prefers cert then stages", () => {
    const path = distinctMasteryPath();
    expect(path[0]).toBe("sf.blink");
    expect(path).toContain("sf.alu-or");
    const prog = distinctMasteryProgress(["sf.blink", "sf.and"]);
    expect(prog.done).toBeGreaterThanOrEqual(2);
    expect(nextDistinctLab(["sf.blink"], "sf.blink")).toBe("sf.and");
  });
});

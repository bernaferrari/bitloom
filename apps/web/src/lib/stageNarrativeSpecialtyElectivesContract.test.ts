import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("stage narratives name MIT specialty electives on Living Device", () => {
  it("boolean/structure/sequential/pipeline stories mention hazard, bus, Mealy, predict electives", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    expect(by.boolean.narrative + by.boolean.blurb).toMatch(/hazard|static/i);
    expect(by.boolean.narrative + by.boolean.blurb).toMatch(/Living Device/);
    expect(by.sequential.narrative + by.sequential.blurb).toMatch(/Mealy|Moore/i);
    expect(by.structure.narrative + by.structure.blurb).toMatch(/tri-state|open-drain|margin/i);
    expect(by.pipeline.narrative + by.pipeline.blurb).toMatch(/predict|control-hazard|CPI/i);
    // specialty still elective unlocks
    expect(by.boolean.capsuleIds).toEqual(
      expect.arrayContaining(["sf.static-hazard", "sf.dynamic-hazard"]),
    );
    expect(by.structure.capsuleIds).toEqual(
      expect.arrayContaining(["sf.tri-state", "sf.open-drain"]),
    );
    expect(by.pipeline.capsuleIds).toContain("sf.branch-predict");
    expect(by.sequential.capsuleIds).toContain("sf.mealy-moore");
  });
});

import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("stage narratives name MIT specialty electives on Living Device", () => {
  it("boolean/structure/sequential/pipeline stories mention hazard, bus, Mealy, predict electives", () => {
    const by = Object.fromEntries(CURRICULUM_STAGES.map((s) => [s.id, s]));
    const boolean = by.boolean;
    const sequential = by.sequential;
    const structure = by.structure;
    const pipeline = by.pipeline;
    expect(boolean).toBeDefined();
    expect(sequential).toBeDefined();
    expect(structure).toBeDefined();
    expect(pipeline).toBeDefined();
    expect(boolean!.narrative + boolean!.blurb).toMatch(/hazard|static/i);
    expect(boolean!.narrative + boolean!.blurb).toMatch(/Living Device/);
    expect(sequential!.narrative + sequential!.blurb).toMatch(/Mealy|Moore/i);
    expect(structure!.narrative + structure!.blurb).toMatch(/tri-state|open-drain|margin/i);
    expect(pipeline!.narrative + pipeline!.blurb).toMatch(/predict|control-hazard|CPI/i);
    // specialty still elective unlocks
    expect(boolean!.capsuleIds).toEqual(
      expect.arrayContaining(["sf.static-hazard", "sf.dynamic-hazard"]),
    );
    expect(structure!.capsuleIds).toEqual(
      expect.arrayContaining(["sf.tri-state", "sf.open-drain"]),
    );
    expect(pipeline!.capsuleIds).toContain("sf.branch-predict");
    expect(sequential!.capsuleIds).toContain("sf.mealy-moore");
  });
});

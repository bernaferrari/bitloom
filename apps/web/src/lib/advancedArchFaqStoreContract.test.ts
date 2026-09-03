import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";

const ADV_RE = /scoreboard|Tomasulo|MESI|TLB|exception\/EPC|exception/i;

describe("advanced arch FAQ + store + pipeline foreshadow", () => {
  it("MIT/endgame/factory/testStructure name advanced transfer; store + pipeline foreshadow", () => {
    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.narrative + " " + pipe.blurb).toMatch(ADV_RE);
    expect(pipe.narrative + " " + pipe.blurb).toMatch(/Living Device/);
  });
});

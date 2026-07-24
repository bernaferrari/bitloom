import { describe, expect, it } from "vitest";
import { skillCopy, skillCoverageIds } from "./skillCopy";
import { GATE1_SKILLS } from "./foundryCurriculum";

describe("Gate-1 skill blurbs name Living Device", () => {
  it("EN+PT skill copy and curriculum blurbs point at Living Device fabric", () => {
    expect(skillCoverageIds().length).toBeGreaterThanOrEqual(40);
    const samples = [
      "g1.bool.not",
      "g1.bool.and_or",
      "g1.seq.setup_hold",
      "g1.path.hazard",
      "g1.cmos.inv",
      "g1.path.alu",
    ];
    for (const id of samples) {
      const skill = GATE1_SKILLS.find((s) => s.id === id);
      expect(skill, id).toBeTruthy();
      expect(skill!.blurb, id).toMatch(/Living Device/i);
      const en = skillCopy(id, "en", skill!);
      expect(en.blurb, id).toMatch(/Living Device/i);
      const pt = skillCopy(id, "pt-BR", skill!);
      expect(pt.blurb, id).toMatch(/Dispositivo Vivo/i);
      // titles stay short language labels
      expect(pt.title.length).toBeGreaterThan(2);
    }
    // no double suffix
    const en = skillCopy("g1.bool.not", "en", { blurb: "Y = NOT A on Living Device." });
    expect(en.blurb.match(/Living Device/gi)?.length ?? 0).toBe(1);
  });
});

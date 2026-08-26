import { describe, expect, it } from "vitest";
import { buildNandSnap, isNandCoachMission } from "./nandCoach";
import { DOMAINS, GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("NAND De Morgan coach leads with Law/Lei on Living Device", () => {
  it("blurbs and formula prefix Law/Lei and name De Morgan dual", () => {
    const en0 = buildNandSnap(1, 1, "en");
    const en1 = buildNandSnap(0, 1, "en");
    const pt0 = buildNandSnap(1, 1, "pt-BR");
    expect(en0.blurb).toMatch(/^Law:/);
    expect(en1.blurb).toMatch(/^Law:/);
    expect(pt0.blurb).toMatch(/^Lei:/);
    expect(en0.formula).toMatch(/^Law:/);
    expect(en0.blurb + en1.blurb).toMatch(/De Morgan/i);
    expect(en0.blurb + en1.blurb).toMatch(/Living Device/);
    expect(pt0.blurb).toMatch(/Dispositivo Vivo|De Morgan/);
    expect(en0.nand).toBe(0);
    expect(en0.demorgan).toBe(0);
    expect(en0.match).toBe(true);
    expect(isNandCoachMission("sf.gate1-boss")).toBe(true);
    expect(isNandCoachMission("sf.cmos-nand")).toBe(true);
  });

  it("foundry minimize and domain boolean labs keep De Morgan path", () => {
    const skill = GATE1_SKILLS.find((entry) => entry.id === "g1.bool.minimize");
    expect(skill?.blurb).toMatch(/Law:.*De Morgan|De Morgan on Living Device/);
    expect(DOMAINS.some((domain) => domain.id === "boolean_algebra")).toBe(true);
    expect(SIGNAL_FOUNDRY.some((capsule) => capsule.id === "sf.gate1-boss")).toBe(true);
    expect(SIGNAL_FOUNDRY.some((capsule) => capsule.id === "sf.cmos-nand")).toBe(true);
    expect(SIGNAL_FOUNDRY.some((capsule) => capsule.id === "sf.and")).toBe(true);
  });
});

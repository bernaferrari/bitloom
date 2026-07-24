import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
];

describe("living dec24 on boolean spine (MIT address-decode pedagogy)", () => {
  it("places 2-to-4 one-hot decoder after priority encode and before ROM + shift", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(st.labPath).toEqual([
      "sf.alu-or",
      "sf.or-cover",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.rom-lut",
      "sf.cmp-gt",
      "sf.fp-order",
      "sf.shift2",
    ]);
    expect(st.requiredIds).toContain("sf.dec24");
    expect(st.bossId).toBe("sf.shift2");
    expect(nextLabPathStep(prior, "sf.pri-enc")).toBe("sf.dec24");
    expect(nextLabPathStep([...prior, "sf.dec24"], "sf.dec24")).toBe("sf.rom-lut");

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.dec24")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("boolean_algebra");
    expect(cap.goal).toMatch(/Y0|Y1|Y2|Y3|¬A|A B/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.dec24")).toBe("dec24");
    expect(cap.rows.some((r) => r.out.Y0 === "1")).toBe(true);
    expect(cap.rows.every((r) => sumHot(r.out) === 1)).toBe(true);
  });
});

function sumHot(out: Record<string, string>): number {
  return ["Y0", "Y1", "Y2", "Y3"].reduce((n, k) => n + (out[k] === "1" ? 1 : 0), 0);
}

import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { isRomCoachMission } from "./romCoach";

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
];

describe("living rom-lut on boolean spine (MIT LUT/FPGA pedagogy)", () => {
  it("places ROM/LUT truth table after decoder and before cmp-gt + shift2 boss", () => {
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
    expect(st.requiredIds).toContain("sf.rom-lut");
    expect(st.bossId).toBe("sf.shift2");
    expect(nextLabPathStep(prior, "sf.dec24")).toBe("sf.rom-lut");
    expect(nextLabPathStep([...prior, "sf.rom-lut"], "sf.rom-lut")).toBe(
      "sf.cmp-gt",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rom-lut")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.goal).toMatch(/ROM|LUT|XOR|A|B/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.rom-lut")).toBe("rom-lut");
    expect(isRomCoachMission("sf.rom-lut")).toBe(true);
    expect(cap.rows.filter((r) => r.out.Y === "1")).toHaveLength(2);
  });
});

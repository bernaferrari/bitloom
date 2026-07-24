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
  "sf.dec24",
  "sf.rom-lut",
];

describe("living cmp-gt on boolean spine (MIT ALU compare pedagogy)", () => {
  it("places 1-bit A>B after ROM/LUT and before fp-order + shift2 boss", () => {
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
    expect(st.requiredIds).toContain("sf.cmp-gt");
    expect(st.bossId).toBe("sf.shift2");
    expect(nextLabPathStep(prior, "sf.rom-lut")).toBe("sf.cmp-gt");
    expect(nextLabPathStep([...prior, "sf.cmp-gt"], "sf.cmp-gt")).toBe(
      "sf.fp-order",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cmp-gt")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("boolean_algebra");
    expect(cap.goal).toMatch(/A|B|¬|∧|>|greater/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.cmp-gt")).toBe("cmp-gt");
    expect(cap.rows.filter((r) => r.out.Y === "1")).toHaveLength(1);
    expect(
      cap.rows.find((r) => r.in.A === "1" && r.in.B === "0")!.out.Y,
    ).toBe("1");
  });
});

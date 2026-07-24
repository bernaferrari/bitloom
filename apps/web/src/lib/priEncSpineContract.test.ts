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
];

describe("living pri-enc on boolean spine (MIT interrupt pedagogy)", () => {
  it("places priority encoder after PLA majority and before decode + shift", () => {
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
    expect(st.requiredIds).toContain("sf.pri-enc");
    expect(st.bossId).toBe("sf.shift2");
    expect(nextLabPathStep(prior, "sf.pla-sop")).toBe("sf.pri-enc");
    expect(nextLabPathStep([...prior, "sf.pri-enc"], "sf.pri-enc")).toBe(
      "sf.dec24",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.pri-enc")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("boolean_algebra");
    expect(cap.goal).toMatch(/Y1|Y0|V|priority|A|B/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.pri-enc")).toBe("pri-enc");
  });
});

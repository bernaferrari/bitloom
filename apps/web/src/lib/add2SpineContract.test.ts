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
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
];

describe("living add2 on width spine (MIT ripple-add pedagogy)", () => {
  it("places 2-bit ripple between 4-bit ALU and 4-bit add stamps", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(st.labPath).toEqual([
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
    ]);
    expect(st.requiredIds).toContain("sf.add2");
    expect(nextLabPathStep(prior, "sf.alu-w4")).toBe("sf.add2");
    expect(nextLabPathStep([...prior, "sf.add2"], "sf.add2")).toBe("sf.add-w4");

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.add2")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.goal).toMatch(/S0|S1|Cout|ripple|A0|B0/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.add2")).toBe("add2");
    expect(cap.rows.some((r) => r.out.Cout === "1")).toBe(true);
  });
});

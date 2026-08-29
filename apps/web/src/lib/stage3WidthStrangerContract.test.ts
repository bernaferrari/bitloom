import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const throughStage2 = [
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
];

describe("Stage-3 N-bit datapath stranger path", () => {
  it("lab path alu-bit → alu-w4 → add2 → add-w4 → cla-idea → reg-w4 → alu-w8 → structure", () => {
    const s3 = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(s3.labPath).toEqual([
      "sf.alu-bit",
      "sf.alu-w4",
      "sf.add2",
      "sf.add-w4",
      "sf.cla-idea",
      "sf.reg-w4",
      "sf.alu-w8",
    ]);
    expect(s3.bossId).toBe("sf.alu-w8");
    for (const id of s3.labPath) {
      const sc = missionById(id)?.scaffold;
      if (id === "sf.cla-idea") expect(sc).toBe("blueprint");
      else expect(sc).toBe("living");
    }
    expect(missionById("sf.alu-w4")?.seed).toBe("alu-w4");
    expect(missionById("sf.alu-w8")?.seed).toBe("alu-w8");
    expect(nextLabPathStep(throughStage2, "sf.uart-shift")).toBe("sf.alu-bit");
    expect(
      nextLabPathStep(
        [
          ...throughStage2,
          "sf.alu-bit",
          "sf.alu-w4",
          "sf.add2",
          "sf.add-w4",
          "sf.cla-idea",
          "sf.reg-w4",
          "sf.alu-w8",
        ],
        "sf.alu-w8",
      ),
    ).toBe("sf.wb-mux");
  });
});

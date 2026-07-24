import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep, firstLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const seqDone = [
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

describe("living alu-bit on width spine (MIT bit-slice pedagogy)", () => {
  it("opens N-bit path on one-bit XOR/mux slice before 4/8-bit stamps", () => {
    expect(CERTIFICATION_CAPSULE_IDS).not.toContain("sf.alu-bit");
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
    expect(st.requiredIds[0]).toBe("sf.alu-bit");
    expect(st.bossId).toBe("sf.alu-w8");
    expect(firstLabPathStep(st)).toBe("sf.alu-bit");
    expect(nextLabPathStep(seqDone, "sf.uart-shift")).toBe("sf.alu-bit");
    expect(nextLabPathStep([...seqDone, "sf.alu-bit"], "sf.alu-bit")).toBe(
      "sf.alu-w4",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.alu-bit")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.goal).toMatch(/XOR|OP|B/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.alu-bit")).toBe("alu-bit");
  });
});

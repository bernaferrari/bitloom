import { describe, expect, it } from "vitest";
import {
  CURRICULUM_STAGES,
  nextLabPathStep,
  teachingSpineComplete,
  highestClearedStageIndex,
} from "./curriculumStages";
import { missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const throughStage4 = [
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
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2",
  "sf.tag-hit",
  "sf.cache-hit",
  "sf.ready-valid",
  "sf.handshake",
];

const stage5 = ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"];
const stage6 = [
  "sf.forward-mux",
  "sf.load-use-stall",
  "sf.pipe-hazard",
  "sf.stall-tax",
  "sf.cpi-reflect",
  "sf.path-synth",
];

describe("Stage-5/6 RV + pipeline spine complete", () => {
  it("Stage-5 lab path builds and explains RV then runs sum", () => {
    const s5 = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(s5.labPath).toEqual(stage5);
    expect(s5.bossId).toBe("sf.rv32i-build");
    expect(missionById("sf.rv-decode")?.scaffold).toBe("living");
    expect(missionById("sf.rv32i-build")?.scaffold).toBe("living");
    const exp = missionById("sf.rv-explain")!;
    expect(exp.scaffold).toBe("blueprint");
    expect(scoreBlueprintAnswer(modelBlueprintAnswer(exp.blueprint!), exp.blueprint!).ok).toBe(
      true,
    );
    expect(nextLabPathStep(throughStage4, "sf.handshake")).toBe("sf.rv-decode");
  });

  it("Stage-6 hazards + CPI + synth complete teaching spine", () => {
    const s6 = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(s6.labPath).toEqual(stage6);
    for (const id of stage6) {
      const m = missionById(id)!;
      if (id === "sf.forward-mux" || id === "sf.load-use-stall" || id === "sf.stall-tax") {
        expect(m.scaffold).toBe("living");
        expect(m.rows?.length ?? 0).toBeGreaterThan(0);
      } else {
        expect(m.scaffold).toBe("blueprint");
        expect(scoreBlueprintAnswer(modelBlueprintAnswer(m.blueprint!), m.blueprint!).ok).toBe(
          true,
        );
      }
    }
    const full = [...throughStage4, ...stage5, ...stage6];
    expect(teachingSpineComplete(full)).toBe(true);
    expect(highestClearedStageIndex(full)).toBe(6);
    expect(nextLabPathStep(full, "sf.path-synth")).toBeNull();
  });
});

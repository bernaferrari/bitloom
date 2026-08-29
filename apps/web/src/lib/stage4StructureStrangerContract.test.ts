import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const throughStage3 = [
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
];

describe("Stage-4 processor structure stranger path", () => {
  it("lab path wb-mux → datapath → branch → regfile → tag-hit → ready-valid → handshake", () => {
    const s4 = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(s4.labPath).toEqual([
      "sf.wb-mux",
      "sf.datapath1",
      "sf.branch-pc",
      "sf.mem-bit",
      "sf.regfile2",
      "sf.tag-hit",
      "sf.cache-hit",
      "sf.ready-valid",
      "sf.handshake",
    ]);
    expect(s4.bossId).toBe("sf.handshake");
    expect(missionById("sf.wb-mux")?.scaffold).toBe("living");
    expect(missionById("sf.tag-hit")?.scaffold).toBe("living");
    const map = missionById("sf.datapath1")!;
    expect(map.scaffold).toBe("blueprint");
    expect(scoreBlueprintAnswer(modelBlueprintAnswer(map.blueprint!), map.blueprint!).ok).toBe(
      true,
    );
    expect(missionById("sf.branch-pc")?.scaffold).toBe("living");
    expect(missionById("sf.regfile2")?.scaffold).toBe("living");
    const hs = missionById("sf.handshake")!;
    expect(hs.scaffold).toBe("blueprint");
    expect(scoreBlueprintAnswer(modelBlueprintAnswer(hs.blueprint!), hs.blueprint!).ok).toBe(true);
    expect(nextLabPathStep(throughStage3, "sf.alu-w8")).toBe("sf.wb-mux");
    expect(
      nextLabPathStep(
        [
          ...throughStage3,
          "sf.wb-mux",
          "sf.datapath1",
          "sf.branch-pc",
          "sf.regfile2",
          "sf.tag-hit",
          "sf.cache-hit",
          "sf.ready-valid",
          "sf.handshake",
        ],
        "sf.handshake",
      ),
    ).toBe("sf.rv-decode");
  });
});

import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isPipeCoachMission } from "./pipeCoach";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const throughRv = [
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
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.x86-micro",
];

describe("pipeline living-first hazard spine (MIT pipe pedagogy)", () => {
  it("opens on forward-mux Living Device before static hazard/CPI desks", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.labPath).toEqual([
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ]);
    expect(st.requiredIds[0]).toBe("sf.forward-mux");
    expect(st.bossId).toBe("sf.cpi-reflect");
    expect(nextLabPathStep(throughRv, "sf.x86-micro")).toBe("sf.forward-mux");
    expect(
      nextLabPathStep([...throughRv, "sf.forward-mux"], "sf.forward-mux"),
    ).toBe("sf.load-use-stall");
    expect(
      nextLabPathStep(
        [...throughRv, "sf.forward-mux", "sf.load-use-stall"],
        "sf.load-use-stall",
      ),
    ).toBe("sf.pipe-hazard");
    expect(
      nextLabPathStep(
        [...throughRv, "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard"],
        "sf.pipe-hazard",
      ),
    ).toBe("sf.stall-tax");
    expect(
      nextLabPathStep(
        [
          ...throughRv,
          "sf.forward-mux",
          "sf.load-use-stall",
          "sf.pipe-hazard",
          "sf.stall-tax",
        ],
        "sf.stall-tax",
      ),
    ).toBe("sf.cpi-reflect");

    const fwd = SIGNAL_FOUNDRY.find((c) => c.id === "sf.forward-mux")!;
    const stall = SIGNAL_FOUNDRY.find((c) => c.id === "sf.load-use-stall")!;
    const tax = SIGNAL_FOUNDRY.find((c) => c.id === "sf.stall-tax")!;
    const haz = SIGNAL_FOUNDRY.find((c) => c.id === "sf.pipe-hazard")!;
    expect(fwd.scaffold).toBe("living");
    expect(stall.scaffold).toBe("living");
    expect(tax.scaffold).toBe("living");
    expect(haz.scaffold).toBe("blueprint");
    expect(isPipeCoachMission("sf.forward-mux")).toBe(true);
    expect(isPipeCoachMission("sf.load-use-stall")).toBe(true);
    expect(isPipeCoachMission("sf.stall-tax")).toBe(true);
    expect(haz.relatedIds ?? []).toEqual(
      expect.arrayContaining(["sf.forward-mux", "sf.load-use-stall"]),
    );
    expect(st.narrative).toMatch(/Living Device/i);
    expect(st.narrative).toMatch(/forward|load-use|stall/i);
  });
});

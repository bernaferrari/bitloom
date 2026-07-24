
import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
import {
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
  highestClearedStageIndex,
  CURRICULUM_STAGES,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { blueprintMisses } from "./steamBridge";

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.shift2",
  "sf.counter4",
  "sf.gray2",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.uart-shift",
  "sf.alu-w4",
  "sf.add-w4",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.regfile2", "sf.ready-valid", "sf.handshake",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.rv32i-sum",
];

describe("Stage 6 pipeline spine capstone", () => {
  it("opens on pipe-hazard after RV build", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(firstLabPathStep(st)).toBe("sf.pipe-hazard");
    expect(st.bossId).toBe("sf.cpi-reflect");
    expect(nextLabPathStep(prior, "sf.rv32i-build")).toBe("sf.pipe-hazard");
    expect(buildScaffoldHint(missionById("sf.pipe-hazard")!)).toMatch(/load-use|bubble|forward/i);
  });

  it("pipe-hazard accepts MIT load-use answer; rejects fluff", () => {
    const m = missionById("sf.pipe-hazard")!;
    expect(m.scaffold).toBe("blueprint");
    const good = scoreBlueprintAnswer(
      "lw then add is a load-use data hazard: MEM result not ready for EX, so stall/bubble. Forwarding fixes many ALU hazards from EX/MEM. Taken branch is a control hazard — still needs a bubble or flush even with forward.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    const bad = scoreBlueprintAnswer("pipelines are fast", m.blueprint!);
    expect(bad.ok).toBe(false);
    expect(blueprintMisses("pipelines are fast", m.blueprint!.keyPhrases).length).toBeGreaterThan(0);
  });

  it("cpi-reflect + path clear full spine", () => {
    const cpi = missionById("sf.cpi-reflect")!;
    const r = scoreBlueprintAnswer(
      "Ideal CPI 1.0. If every 5th instruction needs one stall bubble, stall fraction 0.2 so CPI ≈ 1.2. Hardware fix: forwarding. Forwarding cannot fully save load-use when the load data arrives in MEM too late for the next EX — still need a bubble.",
      cpi.blueprint!,
    );
    expect(r.ok).toBe(true);
    expect(nextLabPathStep([...prior, "sf.pipe-hazard"], "sf.pipe-hazard")).toBe("sf.forward-mux");
    expect(nextLabPathStep([...prior, "sf.pipe-hazard", "sf.forward-mux"], "sf.forward-mux")).toBe("sf.load-use-stall");
    expect(nextLabPathStep([...prior, "sf.pipe-hazard", "sf.forward-mux", "sf.load-use-stall"], "sf.load-use-stall")).toBe("sf.cpi-reflect");
    const before = [...prior, "sf.pipe-hazard", "sf.forward-mux", "sf.load-use-stall"];
    const after = [...before, "sf.cpi-reflect"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("pipeline");
    // full curriculum stages cleared
    const allDone = [
      ...prior,
      "sf.pipe-hazard", "sf.forward-mux", "sf.load-use-stall", "sf.cpi-reflect",
      "sf.path-synth",
    ];
    expect(highestClearedStageIndex(allDone)).toBe(CURRICULUM_STAGES.length);
  });
});

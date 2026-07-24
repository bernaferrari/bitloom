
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
  "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.x86-micro",
  "sf.rv32i-sum",
];

describe("Stage 6 pipeline spine capstone", () => {
  it("opens on forward-mux Living Device after RV build", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(firstLabPathStep(st)).toBe("sf.forward-mux");
    expect(st.bossId).toBe("sf.path-synth");
    expect(nextLabPathStep(prior, "sf.rv32i-build")).toBe("sf.forward-mux");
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
    expect(nextLabPathStep([...prior, "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard"], "sf.pipe-hazard")).toBe("sf.stall-tax");
    const before = [...prior, "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax"];
    const mid = [...before, "sf.cpi-reflect"];
    expect(stageClearEvent(before, mid)).toBeNull();
    const after = [...mid, "sf.path-synth"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("pipeline");
    // full curriculum stages cleared
    const allDone = [
      ...prior,
      "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect",
      "sf.path-synth",
    ];
    expect(highestClearedStageIndex(allDone)).toBe(CURRICULUM_STAGES.length);
  });
});

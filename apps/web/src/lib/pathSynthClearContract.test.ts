import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
import { nextLabPathStep, highestClearedStageIndex, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { blueprintMisses } from "./steamBridge";

const priorThroughCpi = [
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
  "sf.rv32i-sum",
  "sf.forward-mux",
  "sf.load-use-stall",
  "sf.pipe-hazard",
  "sf.stall-tax",
  "sf.cpi-reflect",
];

describe("sf.path-synth spine encore", () => {
  it("is required closing lab path after CPI (MIT spine)", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.labPath).toContain("sf.path-synth");
    expect(st.requiredIds).toContain("sf.path-synth");
    expect(st.bossId).toBe("sf.path-synth");
    expect(st.labPath.at(-1)).toBe("sf.path-synth");
    expect(nextLabPathStep(priorThroughCpi, "sf.cpi-reflect")).toBe("sf.path-synth");
    const m = missionById("sf.path-synth")!;
    expect(m.scaffold).toBe("blueprint");
    expect(buildScaffoldHint(m) || m.hint || "").toMatch(/mux|hazard|setup|path/i);
  });

  it("accepts synthesis oral; rejects fluff", () => {
    const m = missionById("sf.path-synth")!;
    const good = scoreBlueprintAnswer(
      "Mux select chooses ALU op on the control path. Critical path timing: clock period ≥ clk-to-q + combinational delay + setup time. Load-use needs forwarding or a stall bubble; control hazard is a separate flush case on the timing path.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    const bad = scoreBlueprintAnswer("everything is fine", m.blueprint!);
    expect(bad.ok).toBe(false);
    expect(blueprintMisses("everything is fine", m.blueprint!.keyPhrases).length).toBeGreaterThan(
      0,
    );
  });

  it("full required spine includes path-synth before stage clear", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.requiredIds.every((id) => priorThroughCpi.includes(id))).toBe(false);
    const requiredDone = [...priorThroughCpi, "sf.path-synth"];
    expect(st.requiredIds.every((id) => requiredDone.includes(id))).toBe(true);
    expect(highestClearedStageIndex(requiredDone)).toBe(6);
  });
});

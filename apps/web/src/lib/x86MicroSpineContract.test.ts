import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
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
];

describe("x86-micro on RV spine (MIT ISA/decode pedagogy)", () => {
  it("places CISC decode desk after RV explain and before sum", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.labPath).toEqual([
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.rv32i-sum",
    ]);
    expect(st.requiredIds).toContain("sf.x86-micro");
    expect(st.bossId).toBe("sf.rv32i-build");
    expect(nextLabPathStep(prior, "sf.rv-explain")).toBe("sf.x86-micro");
    // rv32i-sum is often already in cert — next undone after x86 is pipeline
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.rv32i-sum");
    // sum already certified — next undone after x86 is pipeline living lab
    expect(nextLabPathStep([...prior, "sf.x86-micro"], "sf.x86-micro")).toBe(
      "sf.forward-mux",
    );
    expect(st.labPath.indexOf("sf.x86-micro")).toBeLessThan(
      st.labPath.indexOf("sf.rv32i-sum"),
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.x86-micro")!;
    expect(cap.scaffold).toBe("blueprint");
    expect(cap.goal).toMatch(/variable|decode|micro|RV|x86/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);

    const m = missionById("sf.x86-micro")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/decode|length|micro|x86|RV/i);
    const ans =
      "x86 has variable-length instructions and prefixes so decode is complex; it cracks CISC into micro-ops. Fixed 32-bit RV needs far less decode state and fewer front-end stalls.";
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(scoreBlueprintAnswer("noise only fluff", m.blueprint!).ok).toBe(false);
  });
});

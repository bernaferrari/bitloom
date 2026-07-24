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
];

describe("cache-hit on structure spine (MIT memory hierarchy pedagogy)", () => {
  it("places hit/miss desk after living tag-hit and before ready/valid", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.labPath).toEqual([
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
    expect(st.requiredIds).toContain("sf.cache-hit");
    expect(st.bossId).toBe("sf.handshake");
    expect(nextLabPathStep(prior, "sf.tag-hit")).toBe("sf.cache-hit");
    expect(nextLabPathStep([...prior, "sf.cache-hit"], "sf.cache-hit")).toBe(
      "sf.ready-valid",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cache-hit")!;
    expect(cap.scaffold).toBe("blueprint");
    expect(cap.goal).toMatch(/tag|valid|miss|hit/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);

    const m = missionById("sf.cache-hit")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/tag|valid|miss|hit|index/i);
    const ans =
      "Direct-mapped: index selects the line; tag compare plus valid bit decide hit. On miss fetch the block from memory, write the line, then complete the load.";
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(scoreBlueprintAnswer("noise only fluff", m.blueprint!).ok).toBe(false);
  });
});

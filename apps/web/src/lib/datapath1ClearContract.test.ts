import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
import { nextLabPathStep, firstLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";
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
];

describe("sf.datapath1 structure lab open", () => {
  it("is blueprint desk after living writeback mux", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(firstLabPathStep(st)).toBe("sf.wb-mux");
    expect(nextLabPathStep(prior, "sf.alu-w8")).toBe("sf.wb-mux");
    expect(nextLabPathStep([...prior, "sf.wb-mux"], "sf.wb-mux")).toBe("sf.datapath1");
    const m = missionById("sf.datapath1")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(6);
    expect(buildScaffoldHint(m)).toMatch(/IF|ID|EX|critical/i);
  });

  it("accepts five-stage map; rejects fluff", () => {
    const m = missionById("sf.datapath1")!;
    const good = scoreBlueprintAnswer(
      "IF fetch instruction from imem[PC]. ID decode and register read. EX ALU operate. MEM data memory access. WB writeback to regfile. Clock period is the critical path of the slowest instruction.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    expect(good.hits.length).toBeGreaterThanOrEqual(6);
    const bad = scoreBlueprintAnswer("cpu does stuff with wires", m.blueprint!);
    expect(bad.ok).toBe(false);
    expect(
      blueprintMisses("cpu does stuff with wires", m.blueprint!.keyPhrases).length,
    ).toBeGreaterThan(0);
  });

  it("next after datapath1 is branch-pc", () => {
    expect(nextLabPathStep([...prior, "sf.wb-mux", "sf.datapath1"], "sf.datapath1")).toBe(
      "sf.branch-pc",
    );
  });
});

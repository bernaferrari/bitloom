import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isPipeCoachMission } from "./pipeCoach";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
  "sf.x86-micro",
  "sf.forward-mux",
  "sf.load-use-stall",
  "sf.pipe-hazard",
];

describe("living stall-tax before CPI desk (MIT performance pedagogy)", () => {
  it("wires EXTRA = LU ∨ BR then opens static CPI reflect", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.labPath).toEqual([
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ]);
    expect(st.requiredIds).toContain("sf.stall-tax");
    expect(st.bossId).toBe("sf.cpi-reflect");
    expect(nextLabPathStep(prior, "sf.pipe-hazard")).toBe("sf.stall-tax");
    expect(nextLabPathStep([...prior, "sf.stall-tax"], "sf.stall-tax")).toBe(
      "sf.cpi-reflect",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.stall-tax")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("microarchitecture");
    expect(cap.goal).toMatch(/LU|BR|EXTRA|∨|OR/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(cap.rows.filter((r) => r.out.EXTRA === "1")).toHaveLength(3);
    expect(seedForMissionId("sf.stall-tax")).toBe("stall-tax");
    expect(isPipeCoachMission("sf.stall-tax")).toBe(true);
    expect(cap.relatedIds).toContain("sf.cpi-reflect");

    const desk = SIGNAL_FOUNDRY.find((c) => c.id === "sf.cpi-reflect")!;
    expect(desk.scaffold).toBe("blueprint");
    expect(desk.relatedIds ?? []).toEqual(
      expect.arrayContaining(["sf.stall-tax"]),
    );

    expect(notTipForMission("sf.stall-tax", "en")?.blurb).toMatch(/Living Device|CPI/i);
    expect(notTipForMission("sf.stall-tax", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/stall-tax/);
    expect(seeds).toMatch(/EXTRA = LU/);
    expect(seeds).toMatch(/Living Device/);
  });
});

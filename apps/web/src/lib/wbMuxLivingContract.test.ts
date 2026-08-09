import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep, firstLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const widthDone = [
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

describe("living writeback mux before single-cycle map (MIT datapath pedagogy)", () => {
  it("wires WD = MEMTOREG ? MEM : ALU then opens datapath1 desk", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.labPath[0]).toBe("sf.wb-mux");
    expect(st.labPath).toContain("sf.datapath1");
    expect(st.requiredIds).toContain("sf.wb-mux");
    expect(firstLabPathStep(st)).toBe("sf.wb-mux");
    expect(nextLabPathStep(widthDone, "sf.alu-w8")).toBe("sf.wb-mux");
    expect(nextLabPathStep([...widthDone, "sf.wb-mux"], "sf.wb-mux")).toBe(
      "sf.datapath1",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.wb-mux")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("microarchitecture");
    expect(cap.goal).toMatch(/MEMTOREG|WD|ALU|MEM/);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(cap.rows.some((r) => r.out.WD === "1")).toBe(true);
    expect(seedForMissionId("sf.wb-mux")).toBe("wb-mux");
    expect(cap.relatedIds).toContain("sf.datapath1");

    const desk = SIGNAL_FOUNDRY.find((c) => c.id === "sf.datapath1")!;
    expect(desk.scaffold).toBe("blueprint");
    expect(desk.relatedIds).toContain("sf.wb-mux");

    const weak = livingLabsForWeakDomains(["microarchitecture"])[0];
    expect(weak).toBeDefined();
    expect(weak!.missionId).toMatch(/wb-mux|branch|regfile|alu|forward|ready/);

    expect(notTipForMission("sf.wb-mux", "en")?.blurb).toMatch(/Living Device|WB|mux/i);
    expect(notTipForMission("sf.wb-mux", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/wb-mux/);
    expect(seeds).toMatch(/MEMTOREG/);
    expect(seeds).toMatch(/Living Device/);
  });
});

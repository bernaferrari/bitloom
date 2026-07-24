import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { seedForMissionId } from "./missionSeed";
import { isCacheCoachMission } from "./cacheCoach";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { notTipForMission } from "./notTip";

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
];

describe("living mem-bit on structure spine (MIT RF cell pedagogy)", () => {
  it("places WE bit cell before regfile2 and cache tag-hit", () => {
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
    expect(st.requiredIds).toContain("sf.mem-bit");
    expect(nextLabPathStep(prior, "sf.branch-pc")).toBe("sf.mem-bit");
    expect(nextLabPathStep([...prior, "sf.mem-bit"], "sf.mem-bit")).toBe(
      "sf.regfile2",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.mem-bit")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.goal).toMatch(/WE|D_in|Q|mux|posedge/i);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(seedForMissionId("sf.mem-bit")).toBe("mem-bit");
    expect(isCacheCoachMission("sf.mem-bit")).toBe(true);
    expect(notTipForMission("sf.mem-bit", "en")?.blurb ?? cap.blurb).toMatch(
      /Living Device|WE|write|hold|mux/i,
    );
  });
});

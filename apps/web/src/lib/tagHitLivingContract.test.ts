import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES, nextLabPathStep } from "./curriculumStages";
import { isCacheCoachMission } from "./cacheCoach";
import { seedForMissionId } from "./missionSeed";
import { notTipForMission } from "./notTip";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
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
];

describe("living cache tag-hit on structure spine (MIT memory pedagogy)", () => {
  it("wires HIT = TAG_EQ ∧ VALID before cache-hit desk, ready/valid, and handshake boss", () => {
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
    expect(st.requiredIds).toContain("sf.tag-hit");
    expect(nextLabPathStep(prior, "sf.regfile2")).toBe("sf.tag-hit");
    expect(nextLabPathStep([...prior, "sf.tag-hit"], "sf.tag-hit")).toBe(
      "sf.cache-hit",
    );
    expect(nextLabPathStep([...prior, "sf.tag-hit", "sf.cache-hit"], "sf.cache-hit")).toBe(
      "sf.ready-valid",
    );

    const cap = SIGNAL_FOUNDRY.find((c) => c.id === "sf.tag-hit")!;
    expect(cap.scaffold).toBe("living");
    expect(cap.domainId).toBe("memory_systems");
    expect(cap.goal).toMatch(/TAG_EQ|VALID|HIT/);
    expect(`${cap.desire} ${cap.blurb}`).toMatch(/Living Device/i);
    expect(cap.rows.some((r) => r.out.HIT === "1")).toBe(true);
    expect(seedForMissionId("sf.tag-hit")).toBe("tag-hit");
    expect(isCacheCoachMission("sf.tag-hit")).toBe(true);

    const mem = livingLabsForWeakDomains(["memory_systems"])[0];
    expect(mem).toBeDefined();
    expect(mem!.missionId).toMatch(/tag-hit|mem-bit|rom|cache/);

    expect(notTipForMission("sf.tag-hit", "en")?.blurb).toMatch(/Living Device/i);
    expect(notTipForMission("sf.tag-hit", "pt-BR")?.blurb).toMatch(/Dispositivo Vivo/i);

    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/tag-hit/);
    expect(seeds).toMatch(/HIT = TAG_EQ/);
    expect(seeds).toMatch(/Living Device/);
  });
});

import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.mesi-f",
  "sf.dir-inv",
  "sf.tlb-sd",
  "sf.way-p",
  "sf.nru",
  "sf.rrpv",
  "sf.incl2",
  "sf.mshr-m",
] as const;
const SEEDS: [string, string][] = [
  ["sf.mesi-f", "mesi-f"],
  ["sf.dir-inv", "dir-inv"],
  ["sf.tlb-sd", "tlb-sd"],
  ["sf.way-p", "way-p"],
  ["sf.nru", "nru"],
  ["sf.rrpv", "rrpv"],
  ["sf.incl2", "incl2"],
  ["sf.mshr-m", "mshr-m"],
];

describe("living memory_systems MESI/dir/repl densify", () => {
  it("thickens MESI-F, directory-inv, TLB-shootdown, way-pred, NRU/RRPV, inclusive-L2, MSHR-merge without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("memory_systems");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["cache_sense", "path_walker"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["memory_systems"], 1)[0]?.missionId).toMatch(
      /tag-hit|byte-we|tag-valid|dirty|wbuf/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining([
        "sf.mesi-f",
        "sf.dir-inv",
        "sf.tlb-sd",
        "sf.way-p",
        "sf.nru",
        "sf.rrpv",
        "sf.incl2",
        "sf.mshr-m",
      ]),
    );

    const memLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "memory_systems" && c.scaffold === "living",
    );
    expect(memLiving.length).toBeGreaterThanOrEqual(62);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.3);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.mesi_f",
      "path.dir_inv",
      "path.tlb_sd",
      "path.way_p",
      "path.nru",
      "path.rrpv",
      "path.incl2",
      "path.mshr_m",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const co = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

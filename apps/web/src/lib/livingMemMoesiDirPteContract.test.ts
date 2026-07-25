import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { quizPromptCoverageIds, quizPromptCopy } from "./quizCopy";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.moesi-o",
  "sf.dir-o",
  "sf.stlb-m",
  "sf.g-bit",
  "sf.pte-u",
  "sf.pte-a",
  "sf.pte-d",
  "sf.mshr-f",
] as const;
const SEEDS: [string, string][] = [
  ["sf.moesi-o", "moesi"],
  ["sf.dir-o", "dir-o"],
  ["sf.stlb-m", "stlb"],
  ["sf.g-bit", "gbit"],
  ["sf.pte-u", "pte-u"],
  ["sf.pte-a", "pte-a"],
  ["sf.pte-d", "pte-d"],
  ["sf.mshr-f", "mshrf"],
];
const BANKS = [
  "path.moesi_o",
  "path.dir_o",
  "path.stlb_m",
  "path.g_bit",
  "path.pte_u",
  "path.pte_a",
  "path.pte_d",
  "path.mshr_f",
] as const;

describe("living memory MOESI/dir/PTE densify", () => {
  it("thickens MOESI-O, directory, STLB, G-bit, PTE U/A/D, MSHR-full without breaking weak heads", () => {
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
      expect(achievementsForMission(id)).toEqual(expect.arrayContaining(["cache_sense"]));
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["memory_systems"], 1)[0]?.missionId).toMatch(
      /tag-hit|byte-we|tag-valid|dirty|wbuf/,
    );

    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining([
        "sf.moesi-o",
        "sf.dir-o",
        "sf.stlb-m",
        "sf.g-bit",
        "sf.pte-u",
        "sf.pte-a",
        "sf.pte-d",
        "sf.mshr-f",
      ]),
    );

    const memLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "memory_systems" && c.scaffold === "living",
    );
    expect(memLiving.length).toBeGreaterThanOrEqual(54);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.8);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
  });
});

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

const IDS = ["sf.pc-inc", "sf.zero-detect", "sf.imm-mux", "sf.bin2gray", "sf.byte-we"] as const;
const SEEDS: [string, string][] = [
  ["sf.pc-inc", "pc-inc"],
  ["sf.zero-detect", "zero-detect"],
  ["sf.imm-mux", "imm-mux"],
  ["sf.bin2gray", "bin2gray"],
  ["sf.byte-we", "byte-we"],
];
const BANKS = [
  "path.pc_inc",
  "path.zero_detect",
  "path.imm_mux",
  "path.bin2gray",
  "path.byte_we",
] as const;

describe("living computer_org datapath atoms", () => {
  it("gives computer_org Living Device hands-on without breaking other weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(4);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    const orgLive = livingLabsForWeakDomains(["computer_org"], 3);
    expect(orgLive.length).toBeGreaterThanOrEqual(1);
    expect(orgLive[0]!.scaffold).toBe("living");
    expect(orgLive[0]!.missionId).toMatch(/^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/);

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.pc-inc", "sf.zero-detect", "sf.imm-mux", "sf.bin2gray"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.byte-we");

    const orgLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "computer_org" && c.scaffold === "living",
    );
    expect(orgLiving.length).toBeGreaterThanOrEqual(4);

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

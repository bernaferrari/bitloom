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
  "sf.gray-bin",
  "sf.sll2",
  "sf.srl2",
  "sf.wb-sel3",
  "sf.pred-t",
  "sf.btb-hit",
  "sf.ecc-par",
  "sf.pte-v",
] as const;
const SEEDS: [string, string][] = [
  ["sf.gray-bin", "gray-bin"],
  ["sf.sll2", "sll2"],
  ["sf.srl2", "srl2"],
  ["sf.wb-sel3", "wb-sel3"],
  ["sf.pred-t", "pred-t"],
  ["sf.btb-hit", "btb-hit"],
  ["sf.ecc-par", "ecc-par"],
  ["sf.pte-v", "pte-v"],
];
const BANKS = [
  "path.gray_bin",
  "path.sll2",
  "path.srl2",
  "path.wb_sel3",
  "path.pred_t",
  "path.btb_hit",
  "path.ecc_par",
  "path.pte_v",
] as const;

describe("living gray/shift/pred/btb/ecc densify", () => {
  it("thickens Gray decode, shifts, WB/predict/BTB, ECC/PTE without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );
    const micro = livingLabsForWeakDomains(["microarchitecture"], 6).map((l) => l.missionId);
    expect(micro.some((id) => /wb|pred|btb|hazard|fwd|kill|flush|stall/.test(id))).toBe(true);

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.gray-bin"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.sll2", "sf.srl2"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.wb-sel3", "sf.pred-t", "sf.btb-hit"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.ecc-par", "sf.pte-v"]),
    );

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.0);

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

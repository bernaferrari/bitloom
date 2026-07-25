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
  "sf.mshr-a",
  "sf.victim",
  "sf.snoop-h",
  "sf.inv-ack",
  "sf.lr-sc",
  "sf.st-buf",
  "sf.sfence",
  "sf.gfree",
] as const;
const SEEDS: [string, string][] = [
  ["sf.mshr-a", "mshr-a"],
  ["sf.victim", "victim"],
  ["sf.snoop-h", "snoop-h"],
  ["sf.inv-ack", "inv-ack"],
  ["sf.lr-sc", "lr-sc"],
  ["sf.st-buf", "st-buf"],
  ["sf.sfence", "sfence"],
  ["sf.gfree", "gfree"],
];
const BANKS = [
  "path.mshr_a",
  "path.victim",
  "path.snoop_h",
  "path.inv_ack",
  "path.lr_sc",
  "path.st_buf",
  "path.sfence",
  "path.gfree",
] as const;

describe("living MSHR/coherence/SFENCE/gfree densify", () => {
  it("thickens MSHR victim snoop inv-ack LR/SC store-buf SFENCE glitch-free without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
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
    expect(livingLabsForWeakDomains(["memory_systems"], 1)[0]?.missionId).toMatch(
      /tag-hit|byte-we|tag-valid|dirty|wbuf/,
    );
    expect(livingLabsForWeakDomains(["computer_org"], 1)[0]?.missionId).toMatch(
      /^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/,
    );
    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["microarchitecture"], 1)[0]?.missionId).toMatch(
      /wb-mux|hazard|fwd|kill|raw|waw|flush/,
    );
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.mshr-a", "sf.victim", "sf.snoop-h"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining(["sf.inv-ack"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.lr-sc", "sf.sfence"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.st-buf"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.gfree"]),
    );

    const memLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "memory_systems" && c.scaffold === "living",
    );
    expect(memLiving.length).toBeGreaterThanOrEqual(22);
    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(21);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.3);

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

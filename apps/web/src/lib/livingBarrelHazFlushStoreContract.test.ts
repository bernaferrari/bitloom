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
  "sf.barrel2",
  "sf.auipc",
  "sf.kill-f",
  "sf.haz-raw",
  "sf.haz-waw",
  "sf.br-flush",
  "sf.clk-en",
  "sf.store-sz",
] as const;
const SEEDS: [string, string][] = [
  ["sf.barrel2", "barrel2"],
  ["sf.auipc", "auipc"],
  ["sf.kill-f", "kill-f"],
  ["sf.haz-raw", "haz-raw"],
  ["sf.haz-waw", "haz-waw"],
  ["sf.br-flush", "br-flush"],
  ["sf.clk-en", "clk-en"],
  ["sf.store-sz", "store-sz"],
];
const BANKS = [
  "path.barrel2",
  "path.auipc",
  "path.kill_f",
  "path.haz_raw",
  "path.haz_waw",
  "path.br_flush",
  "path.clk_en",
  "path.store_sz",
] as const;

describe("living barrel/hazard/flush/store densify", () => {
  it("thickens barrel, AUIPC, hazard classes, flush, clken, store-size without breaking weak heads", () => {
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

    const micro = livingLabsForWeakDomains(["microarchitecture"], 10).map((l) => l.missionId);
    expect(micro.some((id) => /hazard|fwd|forward|byp|kill|flush|raw|waw|stall|rob|load-use/.test(id))).toBe(true);
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.barrel2"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.auipc"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.kill-f", "sf.haz-raw", "sf.haz-waw", "sf.br-flush"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.clk-en"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.store-sz"]),
    );

    const microLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "microarchitecture" && c.scaffold === "living",
    );
    expect(microLiving.length).toBeGreaterThanOrEqual(20);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.9);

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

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
  "sf.store-fwd",
  "sf.fifo-flag",
  "sf.jal-link",
  "sf.rotate2",
  "sf.mesi-m",
  "sf.cla-cout",
  "sf.rob-ready",
] as const;
const SEEDS: [string, string][] = [
  ["sf.store-fwd", "store-fwd"],
  ["sf.fifo-flag", "fifo-flag"],
  ["sf.jal-link", "jal-link"],
  ["sf.rotate2", "rotate2"],
  ["sf.mesi-m", "mesi-m"],
  ["sf.cla-cout", "cla-cout"],
  ["sf.rob-ready", "rob-ready"],
];
const BANKS = [
  "path.store_fwd",
  "path.fifo_flag",
  "path.jal_link",
  "path.rotate2",
  "path.mesi_m",
  "path.cla_cout",
  "path.rob_ready",
] as const;

describe("living store/fifo/jal/cla/rob densify", () => {
  it("deepens memory, org, CLA, and issue without breaking weak heads", () => {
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

    const mem = livingLabsForWeakDomains(["memory_systems"], 8).map((l) => l.missionId);
    expect(mem.some((id) => /tag-hit|store-fwd|fifo|mesi|dirty|wbuf/.test(id))).toBe(true);
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.store-fwd", "sf.fifo-flag", "sf.mesi-m"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.jal-link"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.rotate2", "sf.cla-cout"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.rob-ready"]),
    );

    const memLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "memory_systems" && c.scaffold === "living",
    );
    expect(memLiving.length).toBeGreaterThanOrEqual(8);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.7);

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

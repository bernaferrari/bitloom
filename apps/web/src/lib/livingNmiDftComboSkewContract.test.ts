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
  "sf.nmi",
  "sf.div2",
  "sf.bist-g",
  "sf.bscan-c",
  "sf.pop-2",
  "sf.prio-t",
  "sf.s1-cov",
  "sf.skew",
] as const;
const SEEDS: [string, string][] = [
  ["sf.nmi", "nmi"],
  ["sf.div2", "div2"],
  ["sf.bist-g", "bist-g"],
  ["sf.bscan-c", "bscan-c"],
  ["sf.pop-2", "pop-2"],
  ["sf.prio-t", "prio-t"],
  ["sf.s1-cov", "s1-cov"],
  ["sf.skew", "skew"],
];
const BANKS = [
  "path.nmi",
  "path.div2",
  "path.bist_g",
  "path.bscan_c",
  "path.pop_2",
  "path.prio_t",
  "path.s1_cov",
  "path.skew",
] as const;

describe("living NMI/DFT/combo/skew densify", () => {
  it("thickens NMI div2 BIST boundary popcount priority static-1 skew without breaking weak heads", () => {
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
    expect(livingLabsForWeakDomains(["computer_org"], 1)[0]?.missionId).toMatch(
      /^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/,
    );
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );
    expect(livingLabsForWeakDomains(["memory_systems"], 1)[0]?.missionId).toMatch(
      /tag-hit|byte-we|tag-valid|dirty|wbuf/,
    );
    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop/,
    );

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.nmi"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.div2", "sf.skew"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.bist-g"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining(["sf.bscan-c"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.pop-2"]),
    );
    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toEqual(
      expect.arrayContaining(["sf.prio-t", "sf.s1-cov"]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(25);
    const boolLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "boolean_algebra" && c.scaffold === "living",
    );
    expect(boolLiving.length).toBeGreaterThanOrEqual(26);
    const seqLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "sequential_timing" && c.scaffold === "living",
    );
    expect(seqLiving.length).toBeGreaterThanOrEqual(39);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.45);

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

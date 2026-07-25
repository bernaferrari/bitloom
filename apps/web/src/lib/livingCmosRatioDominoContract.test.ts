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
  "sf.ratio",
  "sf.pseudo",
  "sf.domino",
  "sf.chrg",
  "sf.leak",
  "sf.stackp",
  "sf.passp",
  "sf.foot",
] as const;
const SEEDS: [string, string][] = [
  ["sf.ratio", "ratio"],
  ["sf.pseudo", "pseudo"],
  ["sf.domino", "domino"],
  ["sf.chrg", "chrg"],
  ["sf.leak", "leak"],
  ["sf.stackp", "stackp"],
  ["sf.passp", "passp"],
  ["sf.foot", "foot"],
];
const BANKS = [
  "path.ratio",
  "path.pseudo",
  "path.domino",
  "path.chrg",
  "path.leak",
  "path.stackp",
  "path.passp",
  "path.foot",
] as const;

describe("living CMOS ratio/domino densify", () => {
  it("thickens ratioed/pseudo-nMOS, domino, charge-share, leak, stack-p, pass-p, footer without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("cmos");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(expect.arrayContaining(["cmos_opened"]));
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["cmos"], 1)[0]?.missionId).toMatch(
      /cmos-inv|cmos-nand|aoi|oai|tg|keeper|series|push|clk-gate|retain|weak|pass/,
    );

    expect(specialtyElectiveIdsForDomain("cmos")).toEqual(
      expect.arrayContaining([
        "sf.ratio",
        "sf.pseudo",
        "sf.domino",
        "sf.chrg",
        "sf.leak",
        "sf.stackp",
        "sf.passp",
        "sf.foot",
      ]),
    );

    const cmosLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "cmos" && c.scaffold === "living",
    );
    expect(cmosLiving.length).toBeGreaterThanOrEqual(24);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.6);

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

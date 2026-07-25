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
  "sf.consen",
  "sf.shannon",
  "sf.quine",
  "sf.absorb",
  "sf.distrib",
  "sf.dmorg",
  "sf.dual",
  "sf.unate",
] as const;
const SEEDS: [string, string][] = [
  ["sf.consen", "consen"],
  ["sf.shannon", "shannon"],
  ["sf.quine", "quine"],
  ["sf.absorb", "absorb"],
  ["sf.distrib", "distrib"],
  ["sf.dmorg", "dmorg"],
  ["sf.dual", "dual"],
  ["sf.unate", "unate"],
];

describe("living boolean_algebra consensus/Quine densify", () => {
  it("thickens consensus, Shannon, Quine, absorb, distribute, DeMorgan, dual, unate without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("boolean_algebra");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["both_agree", "layer_walker"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    // Weak-head MUST stay on or-cover (boolean preference head).
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toEqual(
      expect.arrayContaining([
        "sf.consen",
        "sf.shannon",
        "sf.quine",
        "sf.absorb",
        "sf.distrib",
        "sf.dmorg",
        "sf.dual",
        "sf.unate",
      ]),
    );

    const baLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "boolean_algebra" && c.scaffold === "living",
    );
    expect(baLiving.length).toBeGreaterThanOrEqual(36);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.05);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.consen",
      "path.shannon",
      "path.quine",
      "path.absorb",
      "path.distrib",
      "path.dmorg",
      "path.dual",
      "path.unate",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    // Adding ba path banks should ease ma/ba and keep co/ba ≤ 2.0
    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const co = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

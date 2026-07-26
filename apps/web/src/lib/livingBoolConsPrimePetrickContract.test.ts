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
  "sf.cons",
  "sf.prim",
  "sf.ess",
  "sf.petr",
  "sf.cov2",
  "sf.impl",
  "sf.qexp",
  "sf.ucov",
] as const;
const SEEDS: [string, string][] = [
  ["sf.cons", "cons"],
  ["sf.prim", "prim"],
  ["sf.ess", "ess"],
  ["sf.petr", "petr"],
  ["sf.cov2", "cov2"],
  ["sf.impl", "impl"],
  ["sf.qexp", "qexp"],
  ["sf.ucov", "ucov"],
];

describe("living bool consensus/prime/Petrick densify", () => {
  it("thickens consensus, prime/essential, Petrick, cover-min, implicant, Quine-expand, unate-cover without weak-head drift", () => {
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
        expect.arrayContaining(["first_light", "both_agree"]),
      );
      const keys = cap.blueprint?.keyPhrases ?? [];
      expect(new Set(keys.map((k) => k.toLowerCase())).size, id).toBe(keys.length);
      expect(keys.length, id).toBeGreaterThanOrEqual(7);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toEqual(
      expect.arrayContaining([
        "sf.cons",
        "sf.prim",
        "sf.ess",
        "sf.petr",
        "sf.cov2",
        "sf.impl",
        "sf.qexp",
        "sf.ucov",
      ]),
    );

    const boolLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "boolean_algebra" && c.scaffold === "living",
    );
    expect(boolLiving.length).toBeGreaterThanOrEqual(52);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.cons",
      "path.prim",
      "path.ess",
      "path.petr",
      "path.cov2",
      "path.impl",
      "path.qexp",
      "path.ucov",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    const co = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const abs = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

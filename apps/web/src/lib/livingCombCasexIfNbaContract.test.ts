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
  "sf.casex",
  "sf.uif",
  "sf.pif",
  "sf.infl",
  "sf.block",
  "sf.nba",
  "sf.alwc",
  "sf.genv",
] as const;
const SEEDS: [string, string][] = [
  ["sf.casex", "casex"],
  ["sf.uif", "uif"],
  ["sf.pif", "pif"],
  ["sf.infl", "infl"],
  ["sf.block", "block"],
  ["sf.nba", "nba"],
  ["sf.alwc", "alwc"],
  ["sf.genv", "genv"],
];

describe("living combinational_hdl casex/if/NBA densify", () => {
  it("thickens casex, unique/priority if, inferred latch, blocking/NBA, always_comb, genvar without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("combinational_hdl");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["code_is_structure", "both_agree"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop|bcd|crc|sat|eq/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining([
        "sf.casex",
        "sf.uif",
        "sf.pif",
        "sf.infl",
        "sf.block",
        "sf.nba",
        "sf.alwc",
        "sf.genv",
      ]),
    );

    const combLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "combinational_hdl" && c.scaffold === "living",
    );
    expect(combLiving.length).toBeGreaterThanOrEqual(41);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.1);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.casex",
      "path.uif",
      "path.pif",
      "path.infl",
      "path.block",
      "path.nba",
      "path.alwc",
      "path.genv",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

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

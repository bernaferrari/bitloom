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
  "sf.pwm-f",
  "sf.amo-an",
  "sf.div0",
  "sf.mul-s",
  "sf.cdc-h",
  "sf.stk-pu",
  "sf.norm-l",
  "sf.rnd-s",
] as const;
const SEEDS: [string, string][] = [
  ["sf.pwm-f", "pwm-f"],
  ["sf.amo-an", "amo-an"],
  ["sf.div0", "div0"],
  ["sf.mul-s", "mul-s"],
  ["sf.cdc-h", "cdc-h"],
  ["sf.stk-pu", "stk-pu"],
  ["sf.norm-l", "norm-l"],
  ["sf.rnd-s", "rnd-s"],
];
const BANKS = [
  "path.pwm_f",
  "path.amo_an",
  "path.div0",
  "path.mul_s",
  "path.cdc_h",
  "path.stk_pu",
  "path.norm_l",
  "path.rnd_s",
] as const;

describe("living ISA/AMO/FP norm densify", () => {
  it("thickens PWM AMO.AND div0 mul-sign CDC-HS stack-push FP-norm round-sticky without breaking weak heads", () => {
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
    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop|bcd|crc|sat|eq|clz|ctz|lt|ge|mul|rnd/,
    );

    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.pwm-f", "sf.cdc-h"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.amo-an", "sf.div0", "sf.stk-pu", "sf.norm-l"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.mul-s", "sf.rnd-s"]),
    );

    const orgLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "computer_org" && c.scaffold === "living",
    );
    expect(orgLiving.length).toBeGreaterThanOrEqual(44);
    const seqLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "sequential_timing" && c.scaffold === "living",
    );
    expect(seqLiving.length).toBeGreaterThanOrEqual(46);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.0);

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

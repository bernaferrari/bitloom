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
  "sf.aoi21",
  "sf.cmos-nor",
  "sf.push-pull",
  "sf.lfsr3",
  "sf.slt-bit",
  "sf.cdc-pulse",
  "sf.pwm2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.aoi21", "aoi21"],
  ["sf.cmos-nor", "cmos-nor"],
  ["sf.push-pull", "push-pull"],
  ["sf.lfsr3", "lfsr3"],
  ["sf.slt-bit", "slt-bit"],
  ["sf.cdc-pulse", "cdc-pulse"],
  ["sf.pwm2", "pwm2"],
];
const BANKS = [
  "path.aoi21",
  "path.cmos_nor",
  "path.push_pull",
  "path.lfsr3",
  "path.slt_bit",
  "path.cdc_pulse",
  "path.pwm2",
] as const;

describe("living CMOS / LFSR / SLT / CDC pulse / PWM", () => {
  it("densifies CMOS + sequential living without breaking weak-domain heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(2);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["cmos"], 1)[0]?.missionId).toMatch(/cmos/);
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("cmos")).toEqual(
      expect.arrayContaining(["sf.aoi21", "sf.cmos-nor", "sf.push-pull"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.lfsr3", "sf.cdc-pulse", "sf.pwm2"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toContain("sf.slt-bit");

    const cmosLiving = SIGNAL_FOUNDRY.filter((c) => c.domainId === "cmos" && c.scaffold === "living");
    expect(cmosLiving.length).toBeGreaterThanOrEqual(4);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.45);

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

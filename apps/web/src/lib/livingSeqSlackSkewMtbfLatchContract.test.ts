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
  "sf.slack2",
  "sf.skew2",
  "sf.mtbf2",
  "sf.sync2",
  "sf.latch2",
  "sf.recov2",
  "sf.duty2",
  "sf.glitch2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.slack2", "slack2"],
  ["sf.skew2", "skew2"],
  ["sf.mtbf2", "mtbf2"],
  ["sf.sync2", "sync2"],
  ["sf.latch2", "latch2"],
  ["sf.recov2", "recov2"],
  ["sf.duty2", "duty2"],
  ["sf.glitch2", "glitch2"],
];

describe("living seq slack/skew/MTBF/latch densify", () => {
  it("thickens slack, skew, MTBF, sync, latch, recovery, duty, glitch without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("sequential_timing");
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

    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining([
        "sf.slack2",
        "sf.skew2",
        "sf.mtbf2",
        "sf.sync2",
        "sf.latch2",
        "sf.recov2",
        "sf.duty2",
        "sf.glitch2",
      ]),
    );

    const seqLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "sequential_timing" && c.scaffold === "living",
    );
    expect(seqLiving.length).toBeGreaterThanOrEqual(78);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.slack2",
      "path.skew2",
      "path.mtbf2",
      "path.sync2",
      "path.latch2",
      "path.recov2",
      "path.duty2",
      "path.glitch2",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const seq = (quiz.match(/domainId:\s*"sequential_timing"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const abs = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

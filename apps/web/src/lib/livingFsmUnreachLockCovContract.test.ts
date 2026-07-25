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
  "sf.unreach",
  "sf.dead-st",
  "sf.lock-in",
  "sf.cov-arc",
  "sf.oh-dec",
  "sf.def-x",
  "sf.min-h",
  "sf.sync-rel",
] as const;
const SEEDS: [string, string][] = [
  ["sf.unreach", "unreach"],
  ["sf.dead-st", "dead-st"],
  ["sf.lock-in", "lock-in"],
  ["sf.cov-arc", "cov-arc"],
  ["sf.oh-dec", "oh-dec"],
  ["sf.def-x", "def-x"],
  ["sf.min-h", "min-h"],
  ["sf.sync-rel", "sync-rel"],
];

describe("living fsm unreach/lock/coverage densify", () => {
  it("thickens unreachable/dead-state, lock-in, arc-coverage, onehot-decode, default-safe, min-Hamming, sync-release without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("fsm");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["fsm_pulse", "both_agree"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(
      /fsm-toggle|seq-10|traffic|mutex|edge|moore|mealy|onehot|jk|sr|johnson|gray|bin|therm/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining([
        "sf.unreach",
        "sf.dead-st",
        "sf.lock-in",
        "sf.cov-arc",
        "sf.oh-dec",
        "sf.def-x",
        "sf.min-h",
        "sf.sync-rel",
      ]),
    );

    const fsmLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "fsm" && c.scaffold === "living",
    );
    expect(fsmLiving.length).toBeGreaterThanOrEqual(30);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.unreach",
      "path.dead_st",
      "path.lock_in",
      "path.cov_arc",
      "path.oh_dec",
      "path.def_x",
      "path.min_h",
      "path.sync_rel",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    const co = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

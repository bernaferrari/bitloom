import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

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

function domainCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of pathQuizBankIds()) {
    const d = pathQuizItemByBankId(id)?.domainId;
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  return counts;
}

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

    const fsmLiving = SIGNAL_FOUNDRY.filter((c) => c.domainId === "fsm" && c.scaffold === "living");
    expect(fsmLiving.length).toBeGreaterThanOrEqual(30);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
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
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const fsm = counts.fsm ?? 0;
    const co = counts.computer_org ?? 0;
    const ic = counts.interconnect ?? 0;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
  });
});

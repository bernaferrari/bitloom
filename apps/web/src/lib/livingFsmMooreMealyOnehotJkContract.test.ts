import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.moore2",
  "sf.mealy2",
  "sf.onehot2",
  "sf.jk2",
  "sf.sr2",
  "sf.toggle2",
  "sf.traffic2",
  "sf.mutex2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.moore2", "moore2"],
  ["sf.mealy2", "mealy2"],
  ["sf.onehot2", "onehot2"],
  ["sf.jk2", "jk2"],
  ["sf.sr2", "sr2"],
  ["sf.toggle2", "toggle2"],
  ["sf.traffic2", "traffic2"],
  ["sf.mutex2", "mutex2"],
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

describe("living fsm Moore/Mealy/onehot/JK densify", () => {
  it("thickens Moore, Mealy, one-hot, JK, SR, T, traffic walk, mutex without weak-head drift", () => {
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
        expect.arrayContaining(["first_light", "both_agree"]),
      );
      const keys = cap.blueprint?.keyPhrases ?? [];
      expect(new Set(keys.map((k) => k.toLowerCase())).size, id).toBe(keys.length);
      expect(keys.length, id).toBeGreaterThanOrEqual(7);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    const head = livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /fsm-toggle|seq-10|traffic|mutex|edge|moore|mealy|onehot|jk|sr|johnson|gray|bin|therm/,
    );

    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining([
        "sf.moore2",
        "sf.mealy2",
        "sf.onehot2",
        "sf.jk2",
        "sf.sr2",
        "sf.toggle2",
        "sf.traffic2",
        "sf.mutex2",
      ]),
    );

    const fsmLiving = SIGNAL_FOUNDRY.filter((c) => c.domainId === "fsm" && c.scaffold === "living");
    expect(fsmLiving.length).toBeGreaterThanOrEqual(38);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
    for (const bank of [
      "path.moore2",
      "path.mealy2",
      "path.onehot2",
      "path.jk2",
      "path.sr2",
      "path.toggle2",
      "path.traffic2",
      "path.mutex2",
    ]) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const fsm = counts.fsm ?? 0;
    const org = counts.computer_org ?? 0;
    const ic = counts.interconnect ?? 0;
    const mem = counts.memory_systems ?? 0;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(fsm).toBeGreaterThanOrEqual(106);
  });
});

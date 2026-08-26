import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.hold2",
  "sf.setup2",
  "sf.jitter2",
  "sf.cdc2",
  "sf.meta2",
  "sf.async2",
  "sf.pulse2",
  "sf.edge2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.hold2", "hold2"],
  ["sf.setup2", "setup2"],
  ["sf.jitter2", "jitter2"],
  ["sf.cdc2", "cdc2"],
  ["sf.meta2", "meta2"],
  ["sf.async2", "async2"],
  ["sf.pulse2", "pulse2"],
  ["sf.edge2", "edge2"],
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

describe("living seq hold/setup/CDC/meta densify", () => {
  it("thickens hold, setup, jitter, CDC, meta, async reset, pulse, rise without weak-head drift", () => {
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

    const head = livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold|hold|setup|jitter|cdc|meta|async|pulse|edge|slack|skew|sync|latch|duty|glitch/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining([
        "sf.hold2",
        "sf.setup2",
        "sf.jitter2",
        "sf.cdc2",
        "sf.meta2",
        "sf.async2",
        "sf.pulse2",
        "sf.edge2",
      ]),
    );

    const seqLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "sequential_timing" && c.scaffold === "living",
    );
    expect(seqLiving.length).toBeGreaterThanOrEqual(86);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
    for (const bank of ["path.hold2", "path.setup2", "path.cdc2", "path.meta2"]) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }
    for (const bank of ["path.jitter2", "path.async2", "path.pulse2", "path.edge2"]) {
      expect(pathQuizItemByBankId(bank), bank).toBeFalsy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const fsm = counts.fsm ?? 0;
    const org = counts.computer_org ?? 0;
    const ic = counts.interconnect ?? 0;
    const mem = counts.memory_systems ?? 0;
    const abs = counts.digital_abstraction ?? 0;
    const comb = counts.combinational_hdl ?? 0;
    const seq = counts.sequential_timing ?? 0;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
  });
});

import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.xori2",
  "sf.slli2",
  "sf.srli2",
  "sf.lui2",
  "sf.jalr2",
  "sf.lb2",
  "sf.sw2",
  "sf.ebreak2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.xori2", "xori2"],
  ["sf.slli2", "slli2"],
  ["sf.srli2", "srli2"],
  ["sf.lui2", "lui2"],
  ["sf.jalr2", "jalr2"],
  ["sf.lb2", "lb2"],
  ["sf.sw2", "sw2"],
  ["sf.ebreak2", "ebreak2"],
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

describe("living org XORI/JALR/LB/EBREAK densify", () => {
  it("thickens XORI/SLLI/SRLI, LUI, JALR, LB/SW, EBREAK without weak-head or path-ceiling drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("computer_org");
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

    // XORI truth: 1⊕1 = 0
    const xori = SIGNAL_FOUNDRY.find((c) => c.id === "sf.xori2")!;
    const both = xori.rows.find((r) => r.in.RS1 === "1" && r.in.IMM === "1");
    expect(both?.out.XOR).toBe("0");

    expect(livingLabsForWeakDomains(["computer_org"], 1)[0]?.missionId).toMatch(
      /^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining([
        "sf.xori2",
        "sf.slli2",
        "sf.srli2",
        "sf.lui2",
        "sf.jalr2",
        "sf.lb2",
        "sf.sw2",
        "sf.ebreak2",
      ]),
    );

    const orgLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "computer_org" && c.scaffold === "living",
    );
    expect(orgLiving.length).toBeGreaterThanOrEqual(163);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
    // living-only densify: no new path banks (org path already at ceiling)
    for (const bank of [
      "path.xori2",
      "path.slli2",
      "path.srli2",
      "path.lui2",
      "path.jalr2",
      "path.lb2",
      "path.sw2",
      "path.ebreak2",
    ]) {
      expect(pathQuizItemByBankId(bank), bank).toBeFalsy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const org = counts.computer_org ?? 0;
    const ic = counts.interconnect ?? 0;
    const mem = counts.memory_systems ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const abs = counts.digital_abstraction ?? 0;
    const comb = counts.combinational_hdl ?? 0;
    const seq = counts.sequential_timing ?? 0;
    const fsm = counts.fsm ?? 0;
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
  });
});

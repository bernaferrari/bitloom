import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.mtvec-b",
  "sf.medeleg",
  "sf.mideleg",
  "sf.stvec",
  "sf.sepc",
  "sf.scause",
  "sf.sie",
  "sf.stval",
] as const;
const SEEDS: [string, string][] = [
  ["sf.mtvec-b", "mtvec-b"],
  ["sf.medeleg", "medeleg"],
  ["sf.mideleg", "mideleg"],
  ["sf.stvec", "stvec"],
  ["sf.sepc", "sepc"],
  ["sf.scause", "scause"],
  ["sf.sie", "sie"],
  ["sf.stval", "stval"],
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

describe("living computer_org trap CSR/delegate densify", () => {
  it("thickens MTVEC base, MEDELEG/MIDELEG, STVEC, SEPC, SCAUSE, SIE, STVAL without weak-head drift", () => {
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
        expect.arrayContaining(["core_runner", "datapath_cartographer"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["computer_org"], 1)[0]?.missionId).toMatch(
      /^sf\.(pc-inc|zero-detect|imm-mux|bin2gray)$/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining([
        "sf.mtvec-b",
        "sf.medeleg",
        "sf.mideleg",
        "sf.stvec",
        "sf.sepc",
        "sf.scause",
        "sf.sie",
        "sf.stval",
      ]),
    );

    const coLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "computer_org" && c.scaffold === "living",
    );
    expect(coLiving.length).toBeGreaterThanOrEqual(67);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.25);
    const counts = domainCounts();
    for (const bank of [
      "path.mtvec_b",
      "path.medeleg",
      "path.mideleg",
      "path.stvec",
      "path.sepc",
      "path.scause",
      "path.sie",
      "path.stval",
    ]) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const co = counts.computer_org ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const ic = counts.interconnect ?? 0;
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
  });
});

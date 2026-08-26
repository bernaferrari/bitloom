import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.axi-w",
  "sf.axi-aw",
  "sf.tl-b",
  "sf.tl-e",
  "sf.chi-dat",
  "sf.chi-rsp",
  "sf.wlast",
  "sf.rlast",
] as const;
const SEEDS: [string, string][] = [
  ["sf.axi-w", "axi-w"],
  ["sf.axi-aw", "axi-aw"],
  ["sf.tl-b", "tl-b"],
  ["sf.tl-e", "tl-e"],
  ["sf.chi-dat", "chi-dat"],
  ["sf.chi-rsp", "chi-rsp"],
  ["sf.wlast", "wlast"],
  ["sf.rlast", "rlast"],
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

describe("living interconnect AXI/TL channel densify", () => {
  it("thickens AXI W/AW, TileLink B/E, CHI DAT/RSP, WLAST/RLAST without path banks or weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("interconnect");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["handshake_pro", "path_walker"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining([
        "sf.axi-w",
        "sf.axi-aw",
        "sf.tl-b",
        "sf.tl-e",
        "sf.chi-dat",
        "sf.chi-rsp",
        "sf.wlast",
        "sf.rlast",
      ]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(86);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.2);

    // No new path.interconnect banks — ic/ba already near ceiling.
    const counts = domainCounts();
    for (const bank of [
      "path.axi_w",
      "path.axi_aw",
      "path.tl_b",
      "path.tl_e",
      "path.chi_dat",
      "path.chi_rsp",
      "path.wlast",
      "path.rlast",
    ]) {
      expect(pathQuizItemByBankId(bank), bank).toBeFalsy();
    }

    const ba = counts.boolean_algebra ?? 0;
    const ic = counts.interconnect ?? 0;
    const ma = counts.microarchitecture ?? 0;
    const co = counts.computer_org ?? 0;
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
  });
});

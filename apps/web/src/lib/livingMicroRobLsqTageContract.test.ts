import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.rob-f",
  "sf.iq-e",
  "sf.lsq-f",
  "sf.st-fwd",
  "sf.ld-kill",
  "sf.tage-a",
  "sf.btb-f",
  "sf.ras-f",
] as const;
const SEEDS: [string, string][] = [
  ["sf.rob-f", "rob-f"],
  ["sf.iq-e", "iq-e"],
  ["sf.lsq-f", "lsq-f"],
  ["sf.st-fwd", "st-fwd"],
  ["sf.ld-kill", "ld-kill"],
  ["sf.tage-a", "tage-a"],
  ["sf.btb-f", "btb-f"],
  ["sf.ras-f", "ras-f"],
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

describe("living microarchitecture ROB/LSQ/TAGE densify", () => {
  it("thickens ROB/IQ/LSQ full, store-forward, load-kill, TAGE-alloc, BTB/RAS-full without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("microarchitecture");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(
        expect.arrayContaining(["datapath_cartographer", "path_walker"]),
      );
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    // Weak-head stays on preference family.
    const head = livingLabsForWeakDomains(["microarchitecture"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /wb-mux|hazard-or|fwd-ab|kill-f|haz-raw|wb|pred|btb|hazard|fwd|kill|flush|stall/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining([
        "sf.rob-f",
        "sf.iq-e",
        "sf.lsq-f",
        "sf.st-fwd",
        "sf.ld-kill",
        "sf.tage-a",
        "sf.btb-f",
        "sf.ras-f",
      ]),
    );

    const maLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "microarchitecture" && c.scaffold === "living",
    );
    expect(maLiving.length).toBeGreaterThanOrEqual(58);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.0);
    const counts = domainCounts();
    for (const bank of [
      "path.rob_f",
      "path.iq_e",
      "path.lsq_f",
      "path.st_fwd",
      "path.ld_kill",
      "path.tage_a",
      "path.btb_f",
      "path.ras_f",
    ]) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }

    // ma/ba ceiling ~1.75
    const ba = counts.boolean_algebra ?? 0;
    const ma = counts.microarchitecture ?? 0;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
  });
});

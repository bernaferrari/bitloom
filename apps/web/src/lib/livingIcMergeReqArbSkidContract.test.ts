import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.merge3",
  "sf.wide2",
  "sf.req3",
  "sf.resp3",
  "sf.arb3",
  "sf.skid4",
  "sf.flit4",
  "sf.qos4",
] as const;
const SEEDS: [string, string][] = [
  ["sf.merge3", "merge3"],
  ["sf.wide2", "wide2"],
  ["sf.req3", "req3"],
  ["sf.resp3", "resp3"],
  ["sf.arb3", "arb3"],
  ["sf.skid4", "skid4"],
  ["sf.flit4", "flit4"],
  ["sf.qos4", "qos4"],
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

describe("living IC merge/req/arb/skid densify", () => {
  it("thickens merge, width pack, request, response, arbiter, skid, EOP, QoS without weak-head drift", () => {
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
        expect.arrayContaining(["first_light", "both_agree"]),
      );
      const keys = cap.blueprint?.keyPhrases ?? [];
      expect(new Set(keys.map((k) => k.toLowerCase())).size, id).toBe(keys.length);
      expect(keys.length, id).toBeGreaterThanOrEqual(7);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    const head = livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /ready-valid|valid-stall|beat-two|skid|burst|id|req|resp|lock|split|merge|fanout|credit|vc|retry|nack|arb|decode|timeout|backpressure|route|token|flit|qos|hop|turn|ack|crd|pri|beat|rdy|wide/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining([
        "sf.merge3",
        "sf.wide2",
        "sf.req3",
        "sf.resp3",
        "sf.arb3",
        "sf.skid4",
        "sf.flit4",
        "sf.qos4",
      ]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(246);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
    for (const bank of [
      "path.merge3",
      "path.wide2",
      "path.req3",
      "path.resp3",
      "path.arb3",
      "path.skid4",
      "path.flit4",
      "path.qos4",
    ]) {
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
    expect(seedForMissionId("sf.arb3")).toBe("arb3");
  });
});

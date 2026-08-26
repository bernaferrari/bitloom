import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { pathQuizBankIds, pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.noise2",
  "sf.glitch3",
  "sf.tri2",
  "sf.od2",
  "sf.hyst2",
  "sf.zdet2",
  "sf.maj2",
  "sf.schmitt2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.noise2", "noise2"],
  ["sf.glitch3", "glitch3"],
  ["sf.tri2", "tri2"],
  ["sf.od2", "od2"],
  ["sf.hyst2", "hyst2"],
  ["sf.zdet2", "zdet2"],
  ["sf.maj2", "maj2"],
  ["sf.schmitt2", "schmitt2"],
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

describe("living abs noise/tri/hyst/Schmitt densify", () => {
  it("thickens noise margin, glitch, tri-state, open-drain, hysteresis, Z, majority, Schmitt without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("digital_abstraction");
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

    const head = livingLabsForWeakDomains(["digital_abstraction"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /parity3|glitch-filter|od-and|tri-read|maj3|schmitt|z-det|fanout|debounce|wired-or|parity-even|noise|voltage|tri-stat|nm|vil|vih|vol|voh|fan|tau|slew|hyst|zdet|maj|tri|od/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining([
        "sf.noise2",
        "sf.glitch3",
        "sf.tri2",
        "sf.od2",
        "sf.hyst2",
        "sf.zdet2",
        "sf.maj2",
        "sf.schmitt2",
      ]),
    );

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(94);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);
    const counts = domainCounts();
    for (const bank of ["path.noise2", "path.tri2", "path.hyst2", "path.schmitt2"]) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
    }
    for (const bank of ["path.glitch3", "path.od2", "path.zdet2", "path.maj2"]) {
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

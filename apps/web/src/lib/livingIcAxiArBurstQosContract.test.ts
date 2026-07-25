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
  "sf.axi-ar",
  "sf.arlen",
  "sf.awid",
  "sf.arid",
  "sf.axbrst",
  "sf.fixed-b",
  "sf.axlock",
  "sf.qos-n",
] as const;
const SEEDS: [string, string][] = [
  ["sf.axi-ar", "axi-ar"],
  ["sf.arlen", "arlen"],
  ["sf.awid", "awid"],
  ["sf.arid", "arid"],
  ["sf.axbrst", "axbrst"],
  ["sf.fixed-b", "fixed-b"],
  ["sf.axlock", "axlock"],
  ["sf.qos-n", "qos-n"],
];

describe("living interconnect AXI AR/burst/QoS densify", () => {
  it("thickens AXI AR/ARLEN/AWID/ARID, AxBURST, FIXED, AxLOCK, QoS-narrow without path banks or weak-head drift", () => {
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
        "sf.axi-ar",
        "sf.arlen",
        "sf.awid",
        "sf.arid",
        "sf.axbrst",
        "sf.fixed-b",
        "sf.axlock",
        "sf.qos-n",
      ]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(94);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.45);

    // No new path.interconnect banks — ic/ba ceiling.
    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.axi_ar",
      "path.arlen",
      "path.awid",
      "path.arid",
      "path.axbrst",
      "path.fixed_b",
      "path.axlock",
      "path.qos_n",
    ]) {
      expect(quiz, bank).not.toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    const co = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(co / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

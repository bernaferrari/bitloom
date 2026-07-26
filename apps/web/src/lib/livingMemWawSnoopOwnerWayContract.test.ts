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
  "sf.waw2",
  "sf.war2",
  "sf.snoop2",
  "sf.incl3",
  "sf.owner2",
  "sf.way2",
  "sf.inv2",
  "sf.clean2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.waw2", "waw2"],
  ["sf.war2", "war2"],
  ["sf.snoop2", "snoop2"],
  ["sf.incl3", "incl3"],
  ["sf.owner2", "owner2"],
  ["sf.way2", "way2"],
  ["sf.inv2", "inv2"],
  ["sf.clean2", "clean2"],
];

describe("living mem WAW/snoop/owner/way densify", () => {
  it("thickens WAW/WAR, snoop, inclusive, MOESI owner, way, inv, clean without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("memory_systems");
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

    expect(livingLabsForWeakDomains(["memory_systems"], 1)[0]?.missionId).toMatch(
      /tag-hit|byte-we|tag-valid|dirty|wbuf/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining([
        "sf.waw2",
        "sf.war2",
        "sf.snoop2",
        "sf.incl3",
        "sf.owner2",
        "sf.way2",
        "sf.inv2",
        "sf.clean2",
      ]),
    );

    const memLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "memory_systems" && c.scaffold === "living",
    );
    expect(memLiving.length).toBeGreaterThanOrEqual(134);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.waw2",
      "path.war2",
      "path.snoop2",
      "path.incl3",
      "path.owner2",
      "path.way2",
      "path.inv2",
      "path.clean2",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const abs = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    const seq = (quiz.match(/domainId:\s*"sequential_timing"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

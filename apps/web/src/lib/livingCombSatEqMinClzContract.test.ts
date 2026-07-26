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
  "sf.sat2",
  "sf.cmp2",
  "sf.eq2",
  "sf.neq2",
  "sf.min2",
  "sf.max2",
  "sf.clz2",
  "sf.rev2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.sat2", "sat2"],
  ["sf.cmp2", "cmp2"],
  ["sf.eq2", "eq2"],
  ["sf.neq2", "neq2"],
  ["sf.min2", "min2"],
  ["sf.max2", "max2"],
  ["sf.clz2", "clz2"],
  ["sf.rev2", "rev2"],
];

describe("living comb saturate/eq/min/CLZ densify", () => {
  it("thickens saturate, compare, eq/neq, min/max, CLZ, reverse without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("combinational_hdl");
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

    const eq = SIGNAL_FOUNDRY.find((c) => c.id === "sf.eq2")!;
    const both1 = eq.rows.find((r) => r.in.A === "1" && r.in.B === "1");
    expect(both1?.out.EQ).toBe("1");
    const neq = SIGNAL_FOUNDRY.find((c) => c.id === "sf.neq2")!;
    const bothN = neq.rows.find((r) => r.in.A === "1" && r.in.B === "1");
    expect(bothN?.out.NE).toBe("0");

    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop|bcd|crc|sat|eq/,
    );
    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining([
        "sf.sat2",
        "sf.cmp2",
        "sf.eq2",
        "sf.neq2",
        "sf.min2",
        "sf.max2",
        "sf.clz2",
        "sf.rev2",
      ]),
    );

    const combLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "combinational_hdl" && c.scaffold === "living",
    );
    expect(combLiving.length).toBeGreaterThanOrEqual(73);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.sat2",
      "path.cmp2",
      "path.eq2",
      "path.neq2",
      "path.min2",
      "path.max2",
      "path.clz2",
      "path.rev2",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const abs = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const seq = (quiz.match(/domainId:\s*"sequential_timing"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(abs / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    expect(seedsSrc).toMatch(/kind === "eq2"[\s\S]{0,900}C-XNOR/);
    expect(seedsSrc).toMatch(/kind === "neq2"[\s\S]{0,900}C-XOR/);
  });
});

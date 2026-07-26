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
  "sf.dmorg2",
  "sf.absorp2",
  "sf.idem2",
  "sf.ident2",
  "sf.annul2",
  "sf.dist2",
  "sf.compl2",
  "sf.xorid2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.dmorg2", "dmorg2"],
  ["sf.absorp2", "absorp2"],
  ["sf.idem2", "idem2"],
  ["sf.ident2", "ident2"],
  ["sf.annul2", "annul2"],
  ["sf.dist2", "dist2"],
  ["sf.compl2", "compl2"],
  ["sf.xorid2", "xorid2"],
];

describe("living bool De Morgan/absorption laws densify", () => {
  it("thickens De Morgan, absorption, idempotent, identity, annihilator, distributive, complement, XOR-id without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("boolean_algebra");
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

    // absorption: Y follows A
    const abs = SIGNAL_FOUNDRY.find((c) => c.id === "sf.absorp2")!;
    for (const row of abs.rows) {
      expect(row.out.Y).toBe(row.in.A);
    }
    // xorid: A⊕0 = A when ZERO=0
    const xorid = SIGNAL_FOUNDRY.find((c) => c.id === "sf.xorid2")!;
    const z0 = xorid.rows.find((r) => r.in.ZERO === "0" && r.in.A === "1");
    expect(z0?.out.Y).toBe("1");

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe(
      "sf.or-cover",
    );

    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toEqual(
      expect.arrayContaining([
        "sf.dmorg2",
        "sf.absorp2",
        "sf.idem2",
        "sf.ident2",
        "sf.annul2",
        "sf.dist2",
        "sf.compl2",
        "sf.xorid2",
      ]),
    );

    const boolLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "boolean_algebra" && c.scaffold === "living",
    );
    expect(boolLiving.length).toBeGreaterThanOrEqual(60);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.dmorg2",
      "path.absorp2",
      "path.idem2",
      "path.ident2",
      "path.annul2",
      "path.dist2",
      "path.compl2",
      "path.xorid2",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const absd = (quiz.match(/domainId:\s*"digital_abstraction"/g) || []).length;
    const comb = (quiz.match(/domainId:\s*"combinational_hdl"/g) || []).length;
    const seq = (quiz.match(/domainId:\s*"sequential_timing"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    // adding bool path banks raises ba baseline — all ratios should stay legal
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(absd / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(comb / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(seq / Math.max(1, ba)).toBeLessThanOrEqual(2.0);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    expect(seedsSrc).toMatch(/kind === "xorid2"[\s\S]{0,900}C-XOR/);
    expect(seedsSrc).toMatch(/kind === "dmorg2"[\s\S]{0,900}C-OR/);
  });
});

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
  "sf.nmos2",
  "sf.pmos2",
  "sf.pass2",
  "sf.ratio2",
  "sf.aoi2",
  "sf.oai2",
  "sf.tg2",
  "sf.keeper2",
] as const;
const SEEDS: [string, string][] = [
  ["sf.nmos2", "nmos2"],
  ["sf.pmos2", "pmos2"],
  ["sf.pass2", "pass2"],
  ["sf.ratio2", "ratio2"],
  ["sf.aoi2", "aoi2"],
  ["sf.oai2", "oai2"],
  ["sf.tg2", "tg2"],
  ["sf.keeper2", "keeper2"],
];

describe("living cmos nMOS/pMOS/pass/ratio densify", () => {
  it("thickens nMOS, pMOS, pass, ratioed, AOI, OAI, TG, keeper without weak-head drift", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("cmos");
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

    const head =
      livingLabsForWeakDomains(["cmos"], 1)[0]?.missionId ?? "";
    expect(head).toMatch(
      /cmos-inv|cmos-nand|aoi|oai|tg|keeper|series|push|clk-gate|retain|weak|pass/,
    );

    expect(specialtyElectiveIdsForDomain("cmos")).toEqual(
      expect.arrayContaining([
        "sf.nmos2",
        "sf.pmos2",
        "sf.pass2",
        "sf.ratio2",
        "sf.aoi2",
        "sf.oai2",
        "sf.tg2",
        "sf.keeper2",
      ]),
    );

    const cmosLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "cmos" && c.scaffold === "living",
    );
    expect(cmosLiving.length).toBeGreaterThanOrEqual(40);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(3.55);

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.nmos2",
      "path.pmos2",
      "path.pass2",
      "path.ratio2",
      "path.aoi2",
      "path.oai2",
      "path.tg2",
      "path.keeper2",
    ]) {
      expect(quiz, bank).toMatch(new RegExp("bankId:\\s*\"" + bank + "\""));
    }

    const ba = (quiz.match(/domainId:\s*"boolean_algebra"/g) || []).length;
    const ma = (quiz.match(/domainId:\s*"microarchitecture"/g) || []).length;
    const fsm = (quiz.match(/domainId:\s*"fsm"/g) || []).length;
    const org = (quiz.match(/domainId:\s*"computer_org"/g) || []).length;
    const ic = (quiz.match(/domainId:\s*"interconnect"/g) || []).length;
    const mem = (quiz.match(/domainId:\s*"memory_systems"/g) || []).length;
    const cmos = (quiz.match(/domainId:\s*"cmos"/g) || []).length;
    expect(ma / Math.max(1, ba)).toBeLessThanOrEqual(1.75);
    expect(ma / Math.max(1, fsm)).toBeLessThan(1.75);
    expect(org / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(ic / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(mem / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(cmos / Math.max(1, ba)).toBeLessThanOrEqual(2.0);
    expect(cmos).toBeGreaterThanOrEqual(108);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
  });
});

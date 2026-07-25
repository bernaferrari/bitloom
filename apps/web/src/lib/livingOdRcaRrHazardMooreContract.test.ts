import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { seedForMissionId } from "./missionSeed";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { quizPromptCoverageIds, quizPromptCopy } from "./quizCopy";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.od-and",
  "sf.sign-ext",
  "sf.rca2",
  "sf.rr-arb",
  "sf.hazard-or",
  "sf.edge-both",
  "sf.moore-out",
] as const;
const SEEDS: [string, string][] = [
  ["sf.od-and", "od-and"],
  ["sf.sign-ext", "sign-ext"],
  ["sf.rca2", "rca2"],
  ["sf.rr-arb", "rr-arb"],
  ["sf.hazard-or", "hazard-or"],
  ["sf.edge-both", "edge-both"],
  ["sf.moore-out", "moore-out"],
];
const BANKS = [
  "path.od_and",
  "path.sign_ext",
  "path.rca2",
  "path.rr_arb",
  "path.hazard_or",
  "path.edge_both",
  "path.moore_out",
] as const;

describe("living OD/sign-ext/RCA/RR/hazard/edge/Moore", () => {
  it("fills thin abs/fsm/micro living without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(2);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(/fsm-toggle|mutex|traffic|seq-10|moore/);
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.od-and");
    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toContain("sf.rca2");
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.rr-arb");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.hazard-or");
    expect(specialtyElectiveIdsForDomain("fsm")).toContain("sf.moore-out");

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(3);
    const fsmLiving = SIGNAL_FOUNDRY.filter((c) => c.domainId === "fsm" && c.scaffold === "living");
    expect(fsmLiving.length).toBeGreaterThanOrEqual(5);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.5);

    const seedsSrc = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");
    for (const [, seed] of SEEDS) {
      expect(seedsSrc).toMatch(new RegExp(`kind === "${seed}"`));
    }
    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
  });
});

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
  "sf.xnor2",
  "sf.parity-even",
  "sf.mealy-out",
  "sf.onehot-ok",
  "sf.gray-inc",
  "sf.byp-mux",
  "sf.gp-bit",
] as const;
const SEEDS: [string, string][] = [
  ["sf.xnor2", "xnor"],
  ["sf.parity-even", "parity-even"],
  ["sf.mealy-out", "mealy-out"],
  ["sf.onehot-ok", "onehot-ok"],
  ["sf.gray-inc", "gray-inc"],
  ["sf.byp-mux", "byp-mux"],
  ["sf.gp-bit", "gp-bit"],
];
const BANKS = [
  "path.xnor2",
  "path.parity_even",
  "path.mealy_out",
  "path.onehot_ok",
  "path.gray_inc",
  "path.byp_mux",
  "path.gp_bit",
] as const;

describe("living XNOR/parity/Mealy/onehot/Gray/bypass/GP", () => {
  it("densifies equality, FSM, CLA, and bypass living without breaking weak heads", () => {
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
    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(
      /fsm-toggle|mutex|traffic|seq-10|moore|mealy|onehot/,
    );
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );

    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toContain("sf.xnor2");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.parity-even");
    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining(["sf.mealy-out", "sf.onehot-ok"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.byp-mux");
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toContain("sf.gp-bit");

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(0.55);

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

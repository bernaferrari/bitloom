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
  "sf.safe-f",
  "sf.illeg",
  "sf.vend",
  "sf.ufsm",
  "sf.hamp",
  "sf.rst-s",
  "sf.genc",
  "sf.ovlap",
] as const;
const SEEDS: [string, string][] = [
  ["sf.safe-f", "safe-f"],
  ["sf.illeg", "illeg"],
  ["sf.vend", "vend"],
  ["sf.ufsm", "ufsm"],
  ["sf.hamp", "hamp"],
  ["sf.rst-s", "rst-s"],
  ["sf.genc", "genc"],
  ["sf.ovlap", "ovlap"],
];
const BANKS = [
  "path.safe_f_rec",
  "path.illeg_mh",
  "path.vend_disp",
  "path.ufsm_start",
  "path.hamp_pair",
  "path.rst_init",
  "path.genc_bit",
  "path.ovlap_mealy",
] as const;

describe("living FSM safe/vend/UART densify", () => {
  it("thickens safe/illegal, vending, UART FSM, Hamming, reset, Gray-enc, overlap Mealy without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("fsm");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(expect.arrayContaining(["fsm_pulse"]));
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(
      /fsm-toggle|seq-10|traffic|mutex|edge|moore|mealy|onehot|jk|sr|johnson|gray|bin|therm/,
    );

    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining([
        "sf.safe-f",
        "sf.illeg",
        "sf.vend",
        "sf.ufsm",
        "sf.hamp",
        "sf.rst-s",
        "sf.genc",
        "sf.ovlap",
      ]),
    );

    const fsmLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "fsm" && c.scaffold === "living",
    );
    expect(fsmLiving.length).toBeGreaterThanOrEqual(22);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.7);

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

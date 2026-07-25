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
  "sf.lvds",
  "sf.diff-rx",
  "sf.xor-rd",
  "sf.therm",
  "sf.s0-cov",
  "sf.crc-n",
  "sf.lfsr-t",
  "sf.hold-x",
] as const;
const SEEDS: [string, string][] = [
  ["sf.lvds", "lvds"],
  ["sf.diff-rx", "diff-rx"],
  ["sf.xor-rd", "xor-rd"],
  ["sf.therm", "therm"],
  ["sf.s0-cov", "s0-cov"],
  ["sf.crc-n", "crc-n"],
  ["sf.lfsr-t", "lfsr-t"],
  ["sf.hold-x", "hold-x"],
];
const BANKS = [
  "path.lvds",
  "path.diff_rx",
  "path.xor_rd",
  "path.therm",
  "path.s0_cov",
  "path.crc_n",
  "path.lfsr_t",
  "path.hold_x",
] as const;

describe("living SI/coding/hold densify", () => {
  it("thickens LVDS diff-RX XOR-reduce therm static-0 CRC LFSR hold-fix without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );
    expect(livingLabsForWeakDomains(["fsm"], 1)[0]?.missionId).toMatch(
      /fsm-toggle|seq-10|traffic|mutex|edge|moore|mealy|onehot|jk|sr|johnson|gray|bin|therm/,
    );
    expect(livingLabsForWeakDomains(["digital_abstraction"], 1)[0]?.missionId).toMatch(
      /parity3|glitch-filter|od-and|tri-read|maj3|schmitt|z-det|fanout|debounce|wired-or|parity-even|noise|voltage|tri-state|open-drain|hyst|bod|term|diff/,
    );
    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop|bcd|crc/,
    );

    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining(["sf.lvds"]),
    );
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining(["sf.diff-rx"]),
    );
    expect(specialtyElectiveIdsForDomain("boolean_algebra")).toEqual(
      expect.arrayContaining(["sf.xor-rd", "sf.s0-cov"]),
    );
    expect(specialtyElectiveIdsForDomain("fsm")).toEqual(
      expect.arrayContaining(["sf.therm"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.crc-n"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.lfsr-t", "sf.hold-x"]),
    );

    const icLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "interconnect" && c.scaffold === "living",
    );
    expect(icLiving.length).toBeGreaterThanOrEqual(26);
    const boolLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "boolean_algebra" && c.scaffold === "living",
    );
    expect(boolLiving.length).toBeGreaterThanOrEqual(28);
    const seqLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "sequential_timing" && c.scaffold === "living",
    );
    expect(seqLiving.length).toBeGreaterThanOrEqual(41);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.55);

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

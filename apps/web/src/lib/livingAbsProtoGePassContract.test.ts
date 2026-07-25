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
  "sf.bus-h",
  "sf.noise-l",
  "sf.uart-tx",
  "sf.i2c-sp",
  "sf.spi-mi",
  "sf.ge2",
  "sf.pass-n",
  "sf.weak-0",
] as const;
const SEEDS: [string, string][] = [
  ["sf.bus-h", "bus-h"],
  ["sf.noise-l", "noise-l"],
  ["sf.uart-tx", "uart-tx"],
  ["sf.i2c-sp", "i2c-sp"],
  ["sf.spi-mi", "spi-mi"],
  ["sf.ge2", "ge2"],
  ["sf.pass-n", "pass-n"],
  ["sf.weak-0", "weak-0"],
];
const BANKS = [
  "path.bus_h",
  "path.noise_l",
  "path.uart_tx",
  "path.i2c_sp",
  "path.spi_mi",
  "path.ge2",
  "path.pass_n",
  "path.weak_0",
] as const;

describe("living abs/protocol/GE/pass densify", () => {
  it("thickens bus-hold noise-low UART-TX I2C-stop SPI-MISO GE2 nMOS-pass weak-0 without breaking weak heads", () => {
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
    expect(livingLabsForWeakDomains(["digital_abstraction"], 1)[0]?.missionId).toMatch(
      /parity3|glitch-filter|od-and|tri-read|maj3|schmitt|z-det|fanout|debounce|wired-or|parity-even|noise|voltage|tri-state|open-drain|hyst|bod|term|diff|bus-h|noise-l/,
    );
    expect(livingLabsForWeakDomains(["interconnect"], 1)[0]?.missionId).toMatch(
      /ready-valid|valid-stall|beat-two|skid/,
    );
    expect(livingLabsForWeakDomains(["cmos"], 1)[0]?.missionId).toMatch(
      /cmos-inv|cmos-nand|aoi|oai|tg|keeper|series|push|clk-gate|retain|weak|pass/,
    );
    expect(livingLabsForWeakDomains(["sequential_timing"], 1)[0]?.missionId).toMatch(
      /setup-live|two-ff|edge-rise|reg-hold/,
    );
    expect(livingLabsForWeakDomains(["combinational_hdl"], 1)[0]?.missionId).toMatch(
      /code-and|add2|rom-lut|gp-bit|rotate|shift|cla|sub|barrel|sll|srl|sra|full-sub|pop|bcd|crc|sat|eq|clz|ctz|lt|ge/,
    );

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining(["sf.bus-h", "sf.noise-l"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.uart-tx"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining(["sf.i2c-sp", "sf.spi-mi"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.ge2"]),
    );
    expect(specialtyElectiveIdsForDomain("cmos")).toEqual(
      expect.arrayContaining(["sf.pass-n", "sf.weak-0"]),
    );

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(18);
    const cmosLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "cmos" && c.scaffold === "living",
    );
    expect(cmosLiving.length).toBeGreaterThanOrEqual(16);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(1.85);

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

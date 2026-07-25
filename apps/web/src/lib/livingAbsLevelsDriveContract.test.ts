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
  "sf.vih",
  "sf.vil",
  "sf.voh",
  "sf.vol",
  "sf.fan-i",
  "sf.cont-x",
  "sf.wire-o",
  "sf.pd-en",
] as const;
const SEEDS: [string, string][] = [
  ["sf.vih", "vih"],
  ["sf.vil", "vil"],
  ["sf.voh", "voh"],
  ["sf.vol", "vol"],
  ["sf.fan-i", "fan-i"],
  ["sf.cont-x", "cont-x"],
  ["sf.wire-o", "wire-o"],
  ["sf.pd-en", "pd-en"],
];
const BANKS = [
  "path.vih",
  "path.vil",
  "path.voh",
  "path.vol",
  "path.fan_i",
  "path.cont_x",
  "path.wire_o",
  "path.pd_en",
] as const;

describe("living abs levels/drive densify", () => {
  it("thickens VIH/VIL/VOH/VOL, fan-in, contention, wired-OR, pull-down without breaking weak heads", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id)!;
      expect(cap, id).toBeTruthy();
      expect(cap.scaffold, id).toBe("living");
      expect(cap.kind, id).toBe("commission");
      expect(cap.domainId, id).toBe("digital_abstraction");
      expect(cap.goal, id).toMatch(/^Law:/);
      expect(cap.rows.length, id).toBeGreaterThanOrEqual(3);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(3);
      expect(achievementsForMission(id)).toEqual(expect.arrayContaining(["layer_walker"]));
    }
    for (const [id, seed] of SEEDS) {
      expect(seedForMissionId(id), id).toBe(seed);
    }

    expect(livingLabsForWeakDomains(["boolean_algebra"], 1)[0]?.missionId).toBe("sf.or-cover");
    expect(livingLabsForWeakDomains(["digital_abstraction"], 1)[0]?.missionId).toMatch(
      /parity3|glitch-filter|od-and|tri-read|maj3|schmitt|z-det|fanout|debounce|wired-or|parity-even|noise|voltage|tri-state|open-drain|hyst|bod|term|diff|bus-h|noise-l|pull|drv|od-w|bnce|vih|vil|voh|vol/,
    );

    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toEqual(
      expect.arrayContaining([
        "sf.vih",
        "sf.vil",
        "sf.voh",
        "sf.vol",
        "sf.fan-i",
        "sf.cont-x",
        "sf.wire-o",
        "sf.pd-en",
      ]),
    );

    const absLiving = SIGNAL_FOUNDRY.filter(
      (c) => c.domainId === "digital_abstraction" && c.scaffold === "living",
    );
    expect(absLiving.length).toBeGreaterThanOrEqual(30);

    const living = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "living").length;
    const blue = SIGNAL_FOUNDRY.filter((c) => c.scaffold === "blueprint").length;
    expect(living / blue).toBeGreaterThan(2.25);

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

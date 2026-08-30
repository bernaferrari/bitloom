import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";

const IDS = [
  "path.flight_time_ddr",
  "path.cdr_lock_time",
  "path.chiplet_ucie_bump",
  "path.chiplets_partition",
  "path.fsm_safe_default",
  "path.fsm_overlap_mealy",
  "path.noise_immunity_margin",
  "path.four_state_strength",
  "path.dont_care_x_prop",
  "path.resource_sharing",
  "path.shannon_cofactor_bdd",
  "path.lsd_uop_cache",
] as const;

const DOMAINS = [
  "boolean_algebra",
  "cmos",
  "digital_abstraction",
  "combinational_hdl",
  "sequential_timing",
  "fsm",
  "microarchitecture",
  "memory_systems",
  "interconnect",
  "computer_org",
] as const;

describe("elective density + flight/CDR/chiplet path depth", () => {
  it("prefs/electives dense; new items grade; store names flight/UCIe/LSD", () => {
    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    for (const key of DOMAINS) {
      expect(livingLabsForWeakDomains([key], 12).length, `pref ${key}`).toBeGreaterThanOrEqual(2);
      expect(
        specialtyElectivesForWeakDomains([key], 6).length,
        `elec ${key}`,
      ).toBeGreaterThanOrEqual(2);
    }
    expect(
      livingLabsForWeakDomains(["fsm", "interconnect", "digital_abstraction"], 2).length,
    ).toBeGreaterThanOrEqual(5);
    expect(
      specialtyElectivesForWeakDomains(["boolean_algebra", "cmos", "microarchitecture"], 2).length,
    ).toBeGreaterThanOrEqual(5);

    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.flight_time_ddr");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Living Device flight time sets DQS-DQ skew budget; write-leveling compensates",
      ).ok,
    ).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains, specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";

const IDS = [
  "path.power_gating",
  "path.ir_drop_em",
  "path.quine_mccluskey",
  "path.jtag_boundary",
  "path.lfsr_bist",
  "path.write_buffer",
  "path.critical_word_first",
  "path.vipt_alias",
  "path.true_sharing",
  "path.loop_unroll_buffer",
  "path.ground_bounce",
  "path.safe_fsm_encoding",
] as const;

function domainCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of pathQuizBankIds()) {
    const d = pathQuizItemByBankId(id)?.domainId;
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  return counts;
}

describe("power/DFT/cache-share path + dense living-lab prefs", () => {
  it("items grade; prefs/electives dense; FAQs/store/softlock tip name transfer", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.cmos).toBeGreaterThanOrEqual(12);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(12);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(33);
    expect(counts.computer_org).toBeGreaterThanOrEqual(23);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(36);
    expect(counts.interconnect).toBeGreaterThanOrEqual(11);
    expect(counts.fsm).toBeGreaterThanOrEqual(11);

    for (const key of [
      "boolean_algebra",
      "digital_abstraction",
      "cmos",
      "combinational_hdl",
      "sequential_timing",
      "fsm",
      "microarchitecture",
      "memory_systems",
      "interconnect",
      "computer_org",
    ] as const) {
      expect(livingLabsForWeakDomains([key], 6).length, `pref ${key}`).toBeGreaterThanOrEqual(4);
      expect(
        specialtyElectivesForWeakDomains([key], 4).length,
        `elec ${key}`,
      ).toBeGreaterThanOrEqual(2);
    }
    expect(
      livingLabsForWeakDomains(["digital_abstraction", "memory_systems", "interconnect", "cmos"], 2)
        .length,
    ).toBeGreaterThanOrEqual(6);
    expect(
      specialtyElectivesForWeakDomains(["boolean_algebra", "microarchitecture", "fsm"], 2).length,
    ).toBeGreaterThanOrEqual(4);

    for (const id of ["mit", "pathChoice", "emptyEndgame", "softlock", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /power gating|JTAG|Quine|write buffer|VIPT|true vs false|softlock/i,
      );
    }

    expect(t("settings.softlockTipGoal", "en")).toMatch(/specialty electives|living labs/i);
    expect(t("settings.softlockTipGoal", "pt-BR")).toMatch(/eletivas|labs vivos/i);
    expect(t("settings.softlockTipSupport", "en")).toMatch(/export backup|specialty electives/i);

    const sample = pathQuizItemByBankId("path.power_gating");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "power gating uses sleep header transistors to cut leakage; retention must survive wake",
      ).ok,
    ).toBe(true);
  });
});

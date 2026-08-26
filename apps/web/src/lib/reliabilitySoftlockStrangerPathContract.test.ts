import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import {
  SOFTLOCK_STRANGER_LAW,
  SOFTLOCK_STRANGER_TIP,
  isProgressOnlySoftlockScope,
} from "./softlockRecovery";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";
import { supportFaqItems } from "./supportFaq";

const IDS = [
  "path.soft_error_seu",
  "path.nbti_em_ttdb",
  "path.lockstep_tmr",
  "path.march_mbist",
  "path.transition_path_fault",
  "path.metastability_window",
  "path.por_brownout",
  "path.iddq_test",
  "path.antenna_diode",
  "path.design_rule_via",
  "path.watchdog_window",
  "path.cml_lvds_swing",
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

describe("reliability path depth + softlock stranger law", () => {
  it("items grade; store names them; softlock/firstHour export Living Device + Support FAQ", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.memory_systems).toBeGreaterThanOrEqual(37);
    expect(counts.computer_org).toBeGreaterThanOrEqual(35);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(20);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(26);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(19);
    expect(counts.cmos).toBeGreaterThanOrEqual(24);
    expect(counts.fsm).toBeGreaterThanOrEqual(17);
    expect(counts.interconnect).toBeGreaterThanOrEqual(20);

    expect(SOFTLOCK_STRANGER_LAW).toMatch(/^Law:/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/export backup/i);
    expect(isProgressOnlySoftlockScope("progress")).toBe(true);
    expect(isProgressOnlySoftlockScope("progress_and_prefs")).toBe(false);

    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Support FAQ/);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    const sample = pathQuizItemByBankId("path.soft_error_seu");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "SEU soft error flips a stored bit; ECC scrub or TMR mitigates silent corruption",
      ).ok,
    ).toBe(true);
  });
});

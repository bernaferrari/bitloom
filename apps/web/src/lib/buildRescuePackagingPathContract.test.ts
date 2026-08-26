import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.wirebond_c4_bga",
  "path.thermal_foldback",
  "path.boost_converter",
  "path.depletion_nmos_logic",
  "path.swing_restore",
  "path.transimpedance_tia",
  "path.anti_alias_filter",
  "path.burnin_htol",
  "path.fuse_map_otp",
  "path.fsm_coverage_cross",
  "path.pciex_serdes_eq",
  "path.smt_thread_select",
] as const;

describe("build-rescue softlock tip + packaging/power path depth", () => {
  it("build-rescue toast wires FIRST_HOUR tip; packaging/power/DFT items grade", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    const counts: Record<string, number> = {};
    for (const item of draw) {
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(1);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);

    const sample = pathQuizItemByBankId("path.wirebond_c4_bga");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "wirebond vs C4/BGA sets package inductance and loop area that drive SSN",
      ).ok,
    ).toBe(true);
  });
});

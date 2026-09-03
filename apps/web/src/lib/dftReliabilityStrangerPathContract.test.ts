import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.march_c_bist",
  "path.misr_lbist_signature",
  "path.extest_ieee1500",
  "path.adc_bist_histogram",
  "path.dcls_lockstep",
  "path.window_watchdog",
  "path.por_brownout_sequence",
  "path.lost_clock_monitor",
  "path.avfs_ro_aging",
  "path.thermal_throttle_tj",
  "path.hybrid_bond_emib",
  "path.ucie_retimer_pam4",
  "path.moesi_owned_mlc",
  "path.rcu_hazard_pointer",
  "path.sva_vfio",
  "path.congestion_ecn_mark",
] as const;

describe("DFT/reliability path depth + exam transfer stranger copy", () => {
  it("items grade; catalog names MARCH/DCLS/AVFS; exam.transferHint is Law-led", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(t("exam.transferHint", "en")).toMatch(/^Law:/);
    expect(t("exam.transferHint", "en")).toMatch(/weak domain|Living Device|Transfer complete/i);
    expect(t("exam.transferHint", "pt-BR")).toMatch(/^Lei:/);
    expect(t("mission.failRebuild", "en")).toMatch(/^Law:/);
    expect(t("mission.failRebuild", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("mission.failRebuild", "pt-BR")).toMatch(/^Lei:/);
    const sample = pathQuizItemByBankId("path.window_watchdog");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "windowed watchdog faults if you pet too early or too late; a stuck-open ISR alone does not prove health",
      ).ok,
    ).toBe(true);
  });
});

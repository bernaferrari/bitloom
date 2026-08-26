import { describe, expect, it } from "vitest";
import { gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.jtag_idcode_bypass",
  "path.jtag_sample_intest",
  "path.jtag_clamp_highz",
  "path.mbist_bisr_repair",
  "path.prpg_edt_compress",
  "path.transition_path_atpg",
  "path.bridge_cell_aware",
  "path.iddq_quiescent",
  "path.sdpd_pocv",
  "path.si_crosstalk_delta",
  "path.signal_em_via_array",
  "path.double_pattern_fill",
  "path.antenna_diode_cdm",
  "path.hbm_mm_esd",
  "path.spef_rc_ir_drop",
  "path.em_signoff_black_wire",
] as const;

describe("JTAG/DFT/signoff path depth", () => {
  it("items grade; catalog names IDCODE/BISR/EDT/SPEF; thin domains rise", () => {
    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /IDCODE|BYPASS|SAMPLE|INTEST|CLAMP|HIGHZ|BISR|PRPG|EDT|transition|cell-aware|IDDQ|SDPD|POCV|delta-delay|via array|double patterning|CDM|SPEF|EM signoff/i,
    );
    expect(gate2TransferCatalog("pt-BR")).toMatch(
      /IDCODE|BYPASS|BISR|PRPG|EDT|IDDQ|POCV|SPEF|signoff EM/i,
    );
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.jtag_idcode_bypass");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "every TAP must implement IDCODE and BYPASS; BYPASS keeps the scan chain one bit wide per device",
      ).ok,
    ).toBe(true);
  });
});

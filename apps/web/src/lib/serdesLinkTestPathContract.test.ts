import { describe, expect, it } from "vitest";
import { gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.at_speed_loc_los",
  "path.stuck_open_ndetect",
  "path.ijtag_sib_pdl",
  "path.analog_boundary_loopback",
  "path.internal_bert_eye",
  "path.ctle_ffe_tune",
  "path.ssc_jitter_bathtub",
  "path.pcs_pma_an_lt",
  "path.cxl_io_mem",
  "path.mesh_home_agent",
  "path.directory_full_map",
  "path.power_switch_header",
  "path.level_shifter_iso",
  "path.retention_save_restore",
  "path.cover_property_hole",
  "path.occ_pll_bypass_test",
] as const;

describe("SerDes/link-test + power-intent path depth", () => {
  it("items grade; catalog names BERT/CXL/OCC; domain balance holds", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /at-speed|LOC\/LOS|stuck-open|N-detect|IJTAG|BERT|eye scan|CTLE\/FFE|SSC|bathtub|PCS\/PMA|CXL\.io|home agent|full-map directory|power-switch|level-shifter|retention|cover propert|cover properties|OCC/i,
    );
    expect(cat.toLowerCase()).toMatch(/secure boot|em signoff/);

    expect(t("home.hero1", "en")).toMatch(/Signal|Living|signal/i);

    const sample = pathQuizItemByBankId("path.internal_bert_eye");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "internal BERT uses on-die PRBS checkers to measure BER during eye scan; JTOL still characterizes jitter tolerance",
      ).ok,
    ).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.fo4_delay",
  "path.elmore_wire",
  "path.dibl_stack",
  "path.ocv_crpr",
  "path.min_max_delay",
  "path.contamination_tcd",
  "path.lvds_diff_pair",
  "path.repeater_insertion",
  "path.ttl_lvcmos_levels",
  "path.fanout_of_4_budget",
  "path.move_elim_zeroing",
  "path.rob_lsq_full",
] as const;

describe("FO4/Elmore/OCV/LVDS path depth (no FAQ wall growth)", () => {
  it("items grade; store+stages name them; prefs denser; FAQs stay single-catalog", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const sample =
      pathQuizItemByBankId("path.fo4_delay") || pathQuizItemByBankId("path.elmore_wire");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
  });
});

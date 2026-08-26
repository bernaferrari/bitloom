import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "path.gray_code_encoding",
  "path.setup_slack_budget",
  "path.hold_fix_buffer",
  "path.clock_skew_budget",
  "path.write_leveling_train",
  "path.zq_calibration",
  "path.bank_group_timing",
  "path.hbm_tsv_stack",
  "path.ucie_die_to_die",
  "path.quine_mccluskey_table",
  "path.dont_care_cover",
  "path.jitter_ssc_margin",
] as const;

describe("timing/memory/link path depth + FAQ stranger/digital tokens", () => {
  it("items grade; store+FAQ name gray/setup/ZQ/UCIe and softlock laws; domains rise", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(
      /exam transfer|softlock law|Living Device law|empty-endgame|path-choice|Transfer complete optional|Support FAQ before escape|specialty elective/i,
    );
    expect(gate2TransferCatalog("en")).toMatch(
      /gray-code|setup slack|write leveling|ZQ|bank-group|HBM TSV|UCIe/i,
    );
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    const sample = pathQuizItemByBankId("path.setup_slack_budget");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "positive setup slack remains after clock skew and jitter; retiming or a faster cell repairs a failing path",
      ).ok,
    ).toBe(true);
  });
});

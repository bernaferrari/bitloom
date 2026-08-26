import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "path.store_set_replay",
  "path.alias_predictor",
  "path.spec_store_bypass",
  "path.partial_reg_merge",
  "path.allocator_rename_stall",
  "path.footless_np_domino",
  "path.branching_effort",
  "path.bondwire_substrate",
  "path.deep_nwell_triple",
  "path.confidence_path_hist",
  "path.eol_via_rule",
  "path.fsm_one_hot_hazard",
] as const;

describe("store-set/domino/noise path depth + FAQ catalog tokens", () => {
  it("items grade; FAQ catalog names store-set/flight/UCIe; store matches", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog/);
    expect(mit).toMatch(
      /store-set|load-replay|alias predictor|flight-time|UCIe|LSD|resource sharing|four-state|noise-immunity/i,
    );
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);
    expect(mit.length).toBeLessThan(14000);
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);

    const sample = pathQuizItemByBankId("path.store_set_replay");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "store-set predictor tracks likely memory dependences; bad prediction forces load replay",
      ).ok,
    ).toBe(true);
  });
});

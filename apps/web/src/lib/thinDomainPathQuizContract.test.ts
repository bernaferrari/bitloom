import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "path.three_c_miss",
  "path.lru_replace",
  "path.ready_valid_bp",
  "path.credit_flow",
  "path.bus_fight_x",
  "path.ratioed_logic",
  "path.tgate_pass",
  "path.static_discipline",
  "path.four_state_xz",
  "path.onehot_illegal",
  "path.async_gray",
  "path.fence_order",
  "path.latch_infer",
] as const;

describe("thin-domain path quiz fill + progress/hierarchy/store graft", () => {
  it("3C/LRU/interconnect/CMOS/abstraction/FSM/fence/latch items grade; FAQs+store name transfer", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: item!.prompt }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const wide = [...generatePathQuiz(29, 70), ...generatePathQuiz(91, 70)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(
      /compulsory|capacity|conflict|LRU|ready\/valid|credit|ratioed|transmission|static discipline|four-state|one-hot|Gray|fence|latch/i,
    );

    const sample = pathQuizItemByBankId("path.three_c_miss");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "compulsory capacity conflict misses; set associativity reduces conflict",
      ).ok,
    ).toBe(true);

    for (const id of ["progress", "hierarchy"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Law:/);
      expect(en, id).toMatch(/3C|ready\/valid|static discipline|fence/i);
      expect(pt, id).toMatch(/3C|ready\/valid|disciplina|fence/i);
    }

    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Signal Foundry|Dispositivo Vivo/i);
  });
});

import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "path.exam_transfer_loop",
  "path.gate2_optional_depth",
  "path.stranger_softlock_law",
  "path.living_device_law",
  "path.empty_endgame_physics",
  "path.deck_softlock_same",
  "path.path_choice_depth",
  "path.code_is_structure_law",
  "path.transfer_complete_optional",
  "path.support_faq_before_escape",
  "path.closed_tool_not_softlock",
  "path.specialty_elective_handoff",
] as const;

describe("stranger/exam law path depth + thin-domain store tokens", () => {
  it("law items grade; store names K-map/full_case/skid and softlock order; FAQ single catalog", () => {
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
      /K-map essential|full_case|Z-state|skid|transmission-gate|multicycle|false-path/i,
    );
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    expect(t("stuck.resetProgress", "en")).toMatch(/^Law:/);
    expect(t("studio.freePlayHint", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("empty.boardSupport", "en")).toMatch(/^Open /);

    const sample = pathQuizItemByBankId("path.stranger_softlock_law");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "before softlock escape: Test structure, coach, Support FAQ, export backup; escape does not wipe circuit files",
      ).ok,
    ).toBe(true);
  });
});

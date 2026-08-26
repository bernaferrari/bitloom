import { describe, expect, it } from "vitest";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const IDS = [
  "path.mem_disambig",
  "path.rob_retire",
  "path.snoop_vs_directory",
  "path.csr_interrupt",
  "path.superscalar_issue",
  "path.reservation_station",
  "path.store_buffer",
  "path.ecall_privilege",
] as const;

describe("OoO/coherence/interrupt path depth + store/FAQ/pipeline foreshadow", () => {
  it("new items grade; store/FAQ/pipeline name superscalar/RS depth", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(`${item?.prompt ?? ""} ${item?.bankId ?? ""}`, id).toMatch(/Living Device|path\./);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(pipe.narrative + " " + pipe.blurb).toMatch(
      /superscalar|reservation|store-buffer|Gate-2/i,
    );
    expect(pipe.narrative + " " + pipe.blurb).toMatch(/Living Device/);

    for (const id of ["mit", "emptyEndgame", "pathChoice"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(
        /superscalar|reservation|store buffer|ecall|ROB retire/i,
      );
      expect(pt, id).toMatch(/catálogo de transferência Gate-2|Dispositivo Vivo/i);
      expect(gate2TransferCatalog("pt-BR"), id).toMatch(
        /superscalar|reservation|store buffer|ecall|ROB/i,
      );
      expect(en, id).toMatch(/Living Device|Transfer complete|Gate-2/i);
    }

    expect(t("home.hero1", "en")).toMatch(/Signal|Living|signal/i);
    expect(t("home.hero1", "pt-BR")).toMatch(/sinais|Dispositivo|Modele/i);

    const sample = pathQuizItemByBankId("path.rob_retire");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "ROB retire in order keeps exceptions precise after out-of-order execute",
      ).ok,
    ).toBe(true);
  });
});

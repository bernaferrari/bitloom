import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "path.precise_exception",
  "path.imprecise_exception",
  "path.interrupt_latency",
  "path.plic_vector_interrupt",
  "path.page_walk_levels",
  "path.asid_global_pte",
  "path.iommu_device_walk",
  "path.mesi_protocol_states",
  "path.false_sharing_line",
  "path.memory_model_rvwmo",
  "path.lr_sc_reservation",
  "path.aba_problem",
  "path.watchdog_timeout",
  "path.por_brownout",
  "path.shannon_expansion_cover",
  "path.lockstep_compare",
] as const;

describe("arch exception/memory-model path depth + FAQ tokens", () => {
  it("items grade; store+FAQ name MESI/RVWMO/PLIC/ASID; domains rise", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    for (const tok of [
      "precise vs imprecise",
      "PLIC",
      "page walk",
      "ASID",
      "IOMMU",
      "MESI",
      "false sharing",
      "RVWMO",
      "LR/SC",
      "ABA",
      "watchdog",
      "POR",
    ] as const) {
      expect(gate2TransferCatalog("en"), tok).toMatch(
        new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
      );
      expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    }
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    const sample = pathQuizItemByBankId("path.mesi_protocol_states");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "MESI Modified Exclusive Shared Invalid states; a write to Shared needs a bus upgrade before Modified",
      ).ok,
    ).toBe(true);
  });
});

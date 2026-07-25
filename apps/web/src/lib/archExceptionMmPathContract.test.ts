import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(71);
    expect(counts.computer_org).toBeGreaterThanOrEqual(70);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(58);
    expect(counts.fsm).toBeGreaterThanOrEqual(44);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(45);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(43);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(43);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    for (const tok of ["precise", "PLIC", "page walk", "ASID", "IOMMU", "MESI", "false sharing", "RVWMO", "LR/SC", "ABA", "watchdog", "POR"] as const) {
      expect(store, tok).toMatch(new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    }

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    for (const tok of ["precise vs imprecise", "PLIC", "page walk", "ASID", "IOMMU", "MESI", "false sharing", "RVWMO", "LR/SC", "ABA", "watchdog", "POR"] as const) {
      expect(gate2TransferCatalog("en"), tok).toMatch(new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
      expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    }
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 10, 20, 30, 40, 50, 70, 90, 110, 130, 150, 180, 210, 240, 270]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.mesi_protocol_states");
      if (sample) break;
    }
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

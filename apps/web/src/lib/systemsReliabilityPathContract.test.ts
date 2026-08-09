import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.snm_butterfly",
  "path.subthreshold_leakage",
  "path.bti_aging",
  "path.electromigration_rule",
  "path.power_gating_header",
  "path.clock_gating_enable",
  "path.dvfs_operating_point",
  "path.dark_silicon",
  "path.roofline_model",
  "path.amdahl_speedup",
  "path.gustafson_scaled",
  "path.littles_law_queue",
  "path.iron_law_cpi",
  "path.critical_word_first",
  "path.write_allocate_policy",
  "path.fp_round_modes",
] as const;

describe("systems/reliability path depth + FAQ SRT/Amdahl tokens", () => {
  it("items grade; store+FAQ name SNM/BTI/DVFS/Amdahl; domains rise", () => {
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
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) {
      const d = m[1];
      if (!d) continue;
      counts[d] = (counts[d] || 0) + 1;
    }
    expect(counts.cmos).toBeGreaterThanOrEqual(50);
    expect(counts.interconnect).toBeGreaterThanOrEqual(49);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(42);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(45);
    expect(counts.computer_org).toBeGreaterThanOrEqual(64);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(68);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(54);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(41);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/SRT division|unate recursive|SNM|subthreshold|BTI|electromigration|power gating|clock gating|DVFS|dark silicon|roofline|Amdahl|Gustafson|Little|iron-law/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    const sample = pathQuizItemByBankId("path.amdahl_speedup");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Amdahl serial fraction caps parallel speedup so optimizing only the parallel part eventually flattens",
      ).ok,
    ).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.prime_implicant",
  "path.stuck_at_fault",
  "path.sta_false_path",
  "path.multicycle_path",
  "path.clock_gating",
  "path.direct_mapped_set",
  "path.tag_valid_compare",
  "path.lru_replacement",
  "path.btb_ras",
  "path.sequential_consistency",
  "path.scan_chain_dft",
  "path.signal_integrity_xtalk",
] as const;

describe("STA/DFT/cache-org/BTB path depth", () => {
  it("items grade; FAQs/store/stages name prime/STA/DFT/direct-mapped/BTB", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(12);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(13);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(30);
    expect(counts.computer_org).toBeGreaterThanOrEqual(21);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(34);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(11);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(11);

    for (const id of ["mit", "pathChoice", "emptyEndgame", "factory", "softlock"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/Gate-2 transfer catalog lives|Gate-2 transfer catalog|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/prime implicant|clock gating|direct-mapped|BTB|scan|STA|stuck-at/i);
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/prime implicant|clock gating|direct-mapped|BTB|scan|STA/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "sequential", "width", "structure", "pipeline"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const chunk = stages.slice(at, at + 2800);
      expect(chunk, sid).toMatch(/Living Device/);
      expect(chunk, sid).toMatch(
        /prime implicant|clock gating|direct-mapped|scan chain|BTB|STA|stuck-at|tag\/valid/i,
      );
    }

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [7, 19, 31, 47, 61, 89, 101, 127, 151, 181, 211, 241, 281, 313, 349]) {
      sample = generatePathQuiz(seed, 180).find((i) => i.bankId === "path.direct_mapped_set");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "direct-mapped vs set-associative uses index tag valid bits; associativity cuts conflict misses",
      ).ok,
    ).toBe(true);
  });
});

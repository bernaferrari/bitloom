import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.satp_sv39_walk",
  "path.sfence_vma",
  "path.btb_alias_collision",
  "path.ras_mispredict_recover",
  "path.mem_dep_predictor",
  "path.inclusive_exclusive_cache",
  "path.stack_sizing_ratio",
  "path.np_domino_logic",
  "path.keeper_ratio",
  "path.stack_effect_leakage",
  "path.booth_encoding",
  "path.logical_effort_path",
] as const;

describe("CMOS/cache/VM path depth + FAQ read-gate tokens", () => {
  it("items grade; store+FAQ name satp/BTB/RAS/NP-domino; thin domains rise", () => {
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
    expect(counts.computer_org).toBeGreaterThanOrEqual(59);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(66);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(52);
    expect(counts.cmos).toBeGreaterThanOrEqual(44);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(39);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(39);
    // keep balance from exploding forever
    expect((counts.microarchitecture ?? 0) / (counts.combinational_hdl ?? 1)).toBeLessThan(2.0);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/read-gate training|refresh steal|satp\/Sv39|sfence\.vma|BTB alias|RAS mispredict|memory-dependence|inclusive vs exclusive|stack sizing|NP-domino|keeper ratio|stack-effect/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    const sample = pathQuizItemByBankId("path.logical_effort_path");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "logical effort G H B sets stage effort; adding stages can beat one huge gate on FO4 path delay",
      ).ok,
    ).toBe(true);
  });
});

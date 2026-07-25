import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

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
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(55);
    expect(counts.cmos).toBeGreaterThanOrEqual(35);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(32);
    expect(counts.computer_org).toBeGreaterThanOrEqual(49);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(34);
    expect(counts.fsm).toBeGreaterThanOrEqual(30);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog/);
    expect(mit).toMatch(/store-set|load-replay|alias predictor|flight-time|UCIe|LSD|resource sharing|four-state|noise-immunity/i);
    expect((mit.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);
    expect(mit.length).toBeLessThan(14000);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/store-set|load-replay|alias predictor|speculative store bypass|partial-register|allocator|footless|branching effort|bond-wire|deep n-well|end-of-line/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 2, 12, 22, 32, 42, 62, 82, 102, 122, 142, 172, 202, 232, 262]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.store_set_replay");
      if (sample) break;
    }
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

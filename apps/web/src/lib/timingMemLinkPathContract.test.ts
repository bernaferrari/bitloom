import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const IDS = [
  "path.gray_code_encoding",
  "path.setup_slack_budget",
  "path.hold_fix_buffer",
  "path.clock_skew_budget",
  "path.write_leveling_train",
  "path.zq_calibration",
  "path.bank_group_timing",
  "path.hbm_tsv_stack",
  "path.ucie_die_to_die",
  "path.quine_mccluskey_table",
  "path.dont_care_cover",
  "path.jitter_ssc_margin",
] as const;

describe("timing/memory/link path depth + FAQ stranger/digital tokens", () => {
  it("items grade; store+FAQ name gray/setup/ZQ/UCIe and softlock laws; domains rise", () => {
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
    expect(counts.fsm).toBeGreaterThanOrEqual(37);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(42);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(49);
    expect(counts.interconnect).toBeGreaterThanOrEqual(42);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(38);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(38);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/gray-code|setup slack|hold-fix|clock-skew|jitter|write leveling|ZQ|bank-group|HBM TSV|UCIe/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/exam transfer|softlock law|Living Device law|empty-endgame|path-choice|Transfer complete optional|Support FAQ before escape|specialty elective/i);
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/gray-code|setup slack|write leveling|ZQ|bank-group|HBM TSV|UCIe/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 3, 13, 23, 33, 43, 63, 83, 103, 123, 143, 173, 203, 233, 263]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.setup_slack_budget");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "positive setup slack remains after clock skew and jitter; retiming or a faster cell repairs a failing path",
      ).ok,
    ).toBe(true);
  });
});

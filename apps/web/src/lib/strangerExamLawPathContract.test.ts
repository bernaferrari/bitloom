import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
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
    expect(counts.computer_org).toBeGreaterThanOrEqual(55);
    expect(counts.fsm).toBeGreaterThanOrEqual(36);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(36);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(37);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(39);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(61);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(36);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(46);
    expect(counts.interconnect).toBeGreaterThanOrEqual(40);
    expect(counts.cmos).toBeGreaterThanOrEqual(40);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/K-map essential|full_case|Z-state|skid\/elastic|transmission-gate|exam transfer|softlock law|Living Device law|empty-endgame|Deck softlock|path-choice|Transfer complete optional|Support FAQ before escape|closed-tool|specialty elective/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/K-map essential|full_case|Z-state|skid|transmission-gate|multicycle|false-path/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    // stranger copy still Law-led
    expect(t("stuck.resetProgress", "en")).toMatch(/^Law:/);
    expect(t("studio.freePlayHint", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("empty.boardSupport", "en")).toMatch(/^Law:/);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 1, 11, 21, 31, 41, 61, 81, 101, 121, 141, 171, 201, 231, 261]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.stranger_softlock_law");
      if (sample) break;
    }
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

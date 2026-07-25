import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { t } from "./i18n";

const IDS = [
  "path.petrick_cyclic_cover",
  "path.hazard_free_cover",
  "path.one_hot_hazard",
  "path.async_assert_sync_deassert",
  "path.wallace_dadda_tree",
  "path.carry_save_adder",
  "path.read_gate_training",
  "path.refresh_steal",
  "path.tlb_shootdown",
  "path.load_queue_disambig",
  "path.directory_coherence",
  "path.privilege_pmp",
] as const;

describe("arith/coherence path depth + stageOpens Law toast", () => {
  it("items grade; store+FAQ name Petrick/Wallace/TLB/PMP; stageOpens is Law-led", () => {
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
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(40);
    expect(counts.fsm).toBeGreaterThanOrEqual(39);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(38);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(51);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(63);
    expect(counts.computer_org).toBeGreaterThanOrEqual(57);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/Petrick|hazard-free|one-hot|async-assert|Wallace\/Dadda|carry-save|TLB shootdown|directory coherence|load-queue|privilege\/PMP|read-gate|refresh steal/i);

    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Gate-2 transfer catalog lives|Depth themes|Living Device/i);
    expect(gate2TransferCatalog("en")).toMatch(/Quine-McCluskey|don't-care|Petrick|hazard-free|one-hot|async-assert|Wallace\/Dadda|carry-save|TLB shootdown|directory coherence|load-queue|privilege\/PMP/i);
    expect((mit.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);

    const opens = t("toast.stageOpens", "en");
    expect(opens).toMatch(/^Law:/);
    expect(opens).toMatch(/opens \{list\} on Living Device/i);
    expect(opens).toMatch(/Living Device/);
    expect(t("toast.stageOpens", "pt-BR")).toMatch(/^Law:/);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 4, 14, 24, 34, 44, 64, 84, 104, 124, 144, 174, 204, 234, 264]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.carry_save_adder");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "carry-save defers propagate across a multi-operand sum until a final CPA dominates delay",
      ).ok,
    ).toBe(true);
  });
});

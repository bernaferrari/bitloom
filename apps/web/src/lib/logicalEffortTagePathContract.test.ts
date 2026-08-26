import { describe, expect, it } from "vitest";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { supportFaqItems } from "./supportFaq";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy } from "./stageCopy";

const IDS = [
  "path.logical_effort",
  "path.charge_sharing",
  "path.latchup_guard",
  "path.time_borrowing",
  "path.decap_grid_noise",
  "path.gshare_tage",
  "path.mispredict_recovery",
  "path.phys_reg_freelist",
  "path.mealy_moore_factor",
  "path.handshake_fsm",
  "path.termination_series",
  "path.macro_micro_fusion",
] as const;

function domainCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of pathQuizBankIds()) {
    const d = pathQuizItemByBankId(id)?.domainId;
    if (!d) continue;
    counts[d] = (counts[d] || 0) + 1;
  }
  return counts;
}

describe("logical effort / TAGE / fusion path depth (no FAQ wall growth)", () => {
  it("items grade; store+stages name them; thin domains denser; FAQs stay single-catalog", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(19);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(16);
    expect(counts.microarchitecture ?? 0).toBeGreaterThanOrEqual(41);
    expect(counts.fsm ?? 0).toBeGreaterThanOrEqual(16);
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(17);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(32);

    const topicRe =
      /logical effort|gshare|TAGE|mispredict|free list|macro-fusion|charge sharing|time borrowing|termination|latchup/i;
    const prompts = IDS.map((id) => pathQuizItemByBankId(id)?.prompt ?? "").join("\n");
    expect(prompts).toMatch(topicRe);

    for (const sid of ["boolean", "sequential", "pipeline", "structure"] as const) {
      const st = CURRICULUM_STAGES.find((s) => s.id === sid);
      expect(st, sid).toBeTruthy();
      const copy = stageCopy(sid, "en", st!);
      expect(`${copy.blurb} ${copy.narrative}`, sid).toMatch(/Living Device/);
    }

    const mitA = supportFaqItems("en").find((x) => x.id === "mit")?.a ?? "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    expect(
      livingLabsForWeakDomains(["digital_abstraction", "fsm", "cmos"], 2).length,
    ).toBeGreaterThanOrEqual(5);

    const sample = pathQuizItemByBankId("path.logical_effort");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "logical effort g times electrical effort h makes path effort; stage effort sizes the path",
      ).ok,
    ).toBe(true);
  });
});

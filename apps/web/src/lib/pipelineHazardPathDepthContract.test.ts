import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";
import { pathQuizBankIds, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { CURRICULUM_STAGES } from "./curriculumStages";

const IDS = [
  "path.load_to_use",
  "path.bypass_forward",
  "path.structural_hazard",
  "path.pipeline_bubble",
  "path.precise_interrupt",
  "path.memory_barrier",
  "path.register_rename",
  "path.store_queue",
] as const;

const FAQ_ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
  "mit",
  "pathChoice",
  "emptyEndgame",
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

describe("pipeline hazard / rename / barrier path depth", () => {
  it("hazard items grade; FAQs+store name load-to-use/structural; prefs dense; pipeline narrative", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item?.prompt, id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts = domainCounts();
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(31);
    expect(counts.computer_org).toBeGreaterThanOrEqual(16);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(23);

    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect(en, id).toMatch(/project|practice|test|optional|backup|independent|import|compatibility/i);
    }

    const pipeline = CURRICULUM_STAGES.find((s) => s.id === "pipeline");
    expect(`${pipeline?.narrative ?? ""} ${pipeline?.blurb ?? ""}`).toMatch(
      /load-to-use|structural hazard|bypass|bubble|Living Device/i,
    );

    expect(
      livingLabsForWeakDomains(["digital_abstraction", "memory_systems", "interconnect"], 2).length,
    ).toBeGreaterThanOrEqual(4);

    const sample = pathQuizItemByBankId("path.load_to_use");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "load-to-use hazard stalls a dependent op one cycle even with forwarding after a load",
      ).ok,
    ).toBe(true);
  });
});

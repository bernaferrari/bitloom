import { describe, expect, it } from "vitest";
import quiz1PracticeRecords from "./content-data/quiz1-practice.json" with { type: "json" };
import {
  contaminationHits,
  instrumentAssessmentCoverage,
  LEARNING_INSTRUMENTS,
  knownAssessmentIds,
} from "./learningInstruments";

describe("independent learning instruments", () => {
  it("measures every bounded objective with near and far items at every phase", () => {
    expect(instrumentAssessmentCoverage()).toEqual([
      "logic-inverter-v1",
      "logic-and-v1",
      "state-register-v1",
    ]);
    expect(LEARNING_INSTRUMENTS.map((form) => form.phase)).toEqual(["pre", "post", "delayed"]);
    expect(knownAssessmentIds()).toContain("logic-inverter-v1");

    for (const form of LEARNING_INSTRUMENTS) {
      expect(form.items).toHaveLength(6);
      for (const assessmentId of instrumentAssessmentCoverage()) {
        const items = form.items.filter((item) => item.assessmentId === assessmentId);
        expect(items.map((item) => item.kind).sort()).toEqual(["far", "near"]);
        expect(items.every((item) => item.phase === form.phase)).toBe(true);
        expect(items.every((item) => item.misconception.length > 0 && item.rubric.length > 0)).toBe(
          true,
        );
      }
    }
  });

  it("has no verbatim overlap with practice-bank prompts", () => {
    const instrumentPrompts = LEARNING_INSTRUMENTS.flatMap((form) =>
      form.items.map((item) => item.prompt),
    );
    const trainingPrompts = quiz1PracticeRecords.map((record) => record.prompt);
    expect(contaminationHits(instrumentPrompts, trainingPrompts)).toEqual([]);
  });
});

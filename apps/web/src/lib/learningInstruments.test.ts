import { describe, expect, it } from "vitest";
import quiz1PracticeRecords from "./content-data/quiz1-practice.json" with { type: "json" };
import {
  contaminationHits,
  instrumentAssessmentCoverage,
  LEARNING_INSTRUMENTS,
  knownAssessmentIds,
} from "./learningInstruments";

describe("independent learning instruments", () => {
  it("covers inverter, conjunction, and sequential spine items", () => {
    expect(instrumentAssessmentCoverage()).toEqual([
      "logic-inverter-v1",
      "logic-and-v1",
      "state-register-v1",
    ]);
    expect(LEARNING_INSTRUMENTS.map((form) => form.phase)).toEqual(["pre", "post", "delayed"]);
    expect(knownAssessmentIds()).toContain("logic-inverter-v1");
  });

  it("has no verbatim overlap with practice-bank prompts", () => {
    const instrumentPrompts = LEARNING_INSTRUMENTS.flatMap((form) =>
      form.items.map((item) => item.prompt),
    );
    const trainingPrompts = quiz1PracticeRecords.map((record) => record.prompt);
    expect(contaminationHits(instrumentPrompts, trainingPrompts)).toEqual([]);
  });
});

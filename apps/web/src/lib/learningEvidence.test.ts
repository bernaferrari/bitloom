import { describe, expect, it } from "vitest";
import { assessmentById, CORE_LEARNING_ASSESSMENTS, gradeHeldOutCircuit } from "./learningEvidence";

describe("held-out learning evidence", () => {
  it("ships twelve versioned executable assessments", () => {
    expect(CORE_LEARNING_ASSESSMENTS).toHaveLength(12);
    for (const assessment of CORE_LEARNING_ASSESSMENTS) {
      expect(assessment.version).toBe(1);
      expect(assessment.rows.length).toBeGreaterThanOrEqual(2);
      expect(assessmentById(assessment.id)?.objective).toBeTruthy();
    }
  });

  it("cannot be passed by labels or coaching text alone", () => {
    const result = gradeHeldOutCircuit(
      "logic-inverter-v1",
      [
        { id: "input", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "output", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y NOT inverter" },
      ] as never[],
      [] as never[],
    );
    expect(result.ok).toBe(false);
    expect(result.passed).toBeLessThan(result.total);
  });

  it("rejects unknown assessment identifiers without throwing", () => {
    expect(gradeHeldOutCircuit("missing", [], []).ok).toBe(false);
  });
});

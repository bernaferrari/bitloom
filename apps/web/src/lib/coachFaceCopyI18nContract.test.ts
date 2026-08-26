import { describe, expect, it } from "vitest";
import { COACH_FACE_PT_KEYS, coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

describe("coach face copy i18n", () => {
  it("covers every unique coach blurb and title for pt-BR", () => {
    expect(COACH_FACE_PT_KEYS.length).toBeGreaterThan(70);
    const missing = COACH_FACE_PT_KEYS.filter((s) => !coachFaceHasPt(s));
    expect(missing, missing.join(" | ")).toEqual([]);
    const samples = COACH_FACE_PT_KEYS.filter((s) => s.length > 20).slice(0, 12);
    expect(samples.length).toBeGreaterThan(5);
    for (const key of samples) {
      const pt = localizeCoachFace(key, "pt-BR");
      expect(pt.length, key).toBeGreaterThan(0);
    }
  });

  it("localizes sample faces and keeps EN identity", () => {
    const sample = "Clocks don't forgive — timing is an edge neighborhood contract.";
    expect(localizeCoachFace(sample, "en")).toMatch(/Living Device/i);
    expect(localizeCoachFace(sample, "en")).toMatch(/Clocks don't forgive|timing/i);
    expect(localizeCoachFace(sample, "pt-BR")).toMatch(/Clocks não perdoam|vizinhança da borda/);
    expect(localizeCoachFace("Predict first", "pt-BR")).toBe("Preveja primeiro");
  });

  it("keeps empty safe", () => {
    expect(localizeCoachFace(null, "pt-BR")).toBe("");
    expect(localizeCoachFace(undefined, "en")).toBe("");
  });
});

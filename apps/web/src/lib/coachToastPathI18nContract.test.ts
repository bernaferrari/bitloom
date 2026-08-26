import { describe, expect, it } from "vitest";
import { coachToastCopy, coachToastCoverage } from "./coachToastCopy";

describe("coachToast path loanword pt-BR", () => {
  it("does not keep bare path in PT toast values", () => {
    const pts = coachToastCoverage().map((key) => coachToastCopy(key, "pt-BR"));
    for (const v of pts) {
      if (/\bpath\b/i.test(v) && !/caminho/i.test(v)) {
        throw new Error(`coachToast value still has bare path: ${v}`);
      }
    }
    expect(pts.some((v) => /Síntese de caminho ok/i.test(v))).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coachFace don't-care PT", () => {
  it("glosses don't-care as irrelevante", () => {
    expect(
      localizeCoachFace("No request (A=B=0) — V=0, code invalid/don't-care.", "pt-BR"),
    ).toMatch(/don't-care \(irrelevante\)/);
  });
});

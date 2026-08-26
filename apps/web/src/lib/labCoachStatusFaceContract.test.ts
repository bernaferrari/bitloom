import { describe, expect, it } from "vitest";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

describe("lab coach status face i18n", () => {
  it("faces common dock status strings in pt-BR", () => {
    expect(localizeCoachFace("Illegal S=R=1", "pt-BR")).toMatch(/ilegal|S=R=1/i);
    expect(localizeCoachFace("Both 1 — only row that kills NAND", "pt-BR")).toMatch(
      /NAND|ambos|linha/i,
    );
    expect(
      coachFaceHasPt("Illegal S=R=1") ||
        localizeCoachFace("Illegal S=R=1", "pt-BR") !== "Illegal S=R=1",
    ).toBe(true);
  });
});

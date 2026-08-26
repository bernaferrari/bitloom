import { describe, expect, it } from "vitest";
import { localizeCoachFace } from "./coachFaceCopy";

describe("lab coach chrome i18n", () => {
  it("titles and takeaways go through localizeCoachFace", () => {
    expect(localizeCoachFace("Majority", "pt-BR")).toMatch(/Maioria/i);
    expect(localizeCoachFace("Levels", "pt-BR")).toMatch(/Níveis|Niveis/i);
  });
});

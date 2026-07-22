import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { blueprintCopy } from "./blueprintCopy";

describe("meio-somador plural PT", () => {
  it("uses meio-somadores not meios-somadores", () => {
    const t = coachToastCopy(
      "Two half-adders + OR. Predict first, then assemble the textbook circuit.",
      "pt-BR",
    );
    expect(t.toLowerCase()).toMatch(/meio-somadores|dois meio/);
    expect(t.toLowerCase()).not.toMatch(/meios-somadores/);
    const bp = blueprintCopy("sf.full-add", "pt-BR", {
      prompt: "x",
      hint: "Two half-adders + OR",
    });
    const blob = `${bp.prompt} ${bp.hint ?? ""}`.toLowerCase();
    expect(blob).not.toMatch(/meios-somadores/);
    if (blob.includes("meio")) {
      expect(blob).toMatch(/meio-somador/);
    }
  });
});

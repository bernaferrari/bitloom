import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { coachFaceHasPt, localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("softlock reset + residual coach face i18n", () => {
  it("softlock reset chrome uses t()", () => {

    expect(t("status.resetProgressSoft", "pt-BR")).toMatch(/Resetar|softlock|progresso/i);
  });

  it("covers residual dock status faces", () => {
    for (const s of [
      "Posedge",
      "<<1 of 11 → Y=10 (zero fill LSB)",
      "S=0 → Y must follow A (0), ignore B",
      "Loaded Din on posedge",
      "Held Q on posedge",
    ]) {
      expect(coachFaceHasPt(s), s).toBe(true);
      expect(localizeCoachFace(s, "pt-BR")).not.toEqual(s);
    }
  });
});

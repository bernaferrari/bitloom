import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { t } from "./i18n";
import { scaffoldHintCopy } from "./missionCopy";
import { blueprintCopy } from "./blueprintCopy";

describe("decoder/SR/mutex PT labels", () => {
  it("decoder lab toast + SR spark ports", () => {
    expect(
      coachToastCopy("Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot", "pt-BR"),
    ).toMatch(/decodificador/i);
    expect(
      coachToastCopy("Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot", "pt-BR"),
    ).not.toMatch(/Lab decoder/i);
    expect(
      coachToastCopy("SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)", "pt-BR"),
    ).toMatch(/entrada|saída/i);
    expect(
      coachToastCopy("SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)", "pt-BR"),
    ).not.toMatch(/S\/R in/);
  });

  it("mutex multi-hot coach + blueprint dec24", () => {
    expect(t("coach.mutexMultiHot", "pt-BR")).toMatch(/acesa|quente/);
    expect(t("coach.mutexMultiHot", "pt-BR")).toMatch(/multi-hot|inseguro/);
    const hint = scaffoldHintCopy(
      "sf.mutex-light",
      "pt-BR",
      "SAFE one-hot: edit CODE so exactly one of G/Y/R is hot.",
    );
    expect(hint.toLowerCase()).toMatch(/acesa|quente|one-hot/);
    const bp = blueprintCopy("sf.dec24", "pt-BR", {
      prompt: "Decoder 2-to-4: one-hot Y0..Y3",
      hint: "x",
    });
    expect(bp.prompt).toMatch(/Decodificador/i);
    expect(bp.prompt).not.toMatch(/^Decoder /);
  });
});

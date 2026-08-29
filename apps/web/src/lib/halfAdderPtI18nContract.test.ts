import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";
import { achievementCopy } from "./achievementCopy";

describe("half-adder / scaffold phrasing calm in pt-BR", () => {
  it("uses meio-somador/Soma and esqueleto instead of bare EN half-adder/scaffold/Sum prose", () => {
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(/meio-somador/i);
    expect(t("home.certSpineBlurb", "pt-BR")).not.toMatch(/half-adder/i);
    expect(t("coach.halfAdd", "pt-BR")).toMatch(/Soma/i);
    expect(t("coach.fullAdd", "pt-BR")).toMatch(/Soma/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(/Esqueleto/i);
    expect(t("status.scaffoldPaused", "pt-BR")).not.toMatch(/\bScaffold\b/);
    expect(t("pred.sum_0_cout_0_if_all_inputs_0", "pt-BR")).toMatch(/todas as entradas/i);
    expect(t("pred.sum_0_cout_0_if_all_inputs_0", "pt-BR")).not.toMatch(/all inputs/i);
    expect(
      coachToastCopy("Half-adder lab — place XOR→Sum and AND→Carry, then lock prediction", "pt-BR"),
    ).toMatch(/meio-somador|Soma/i);
    expect(
      coachToastCopy("Half-adder lab — place XOR→Sum and AND→Carry, then lock prediction", "pt-BR"),
    ).not.toMatch(/half-adder/i);
    expect(
      coachToastCopy(
        "Full-adder lab — place XOR/AND/OR network for Sum & Cout, then lock prediction",
        "pt-BR",
      ),
    ).toMatch(/somador completo|Soma/i);
    expect(
      coachToastCopy(
        "Full-adder lab — place XOR/AND/OR network for Sum & Cout, then lock prediction",
        "pt-BR",
      ),
    ).not.toMatch(/full-adder/i);
    expect(coachToastCopy("Wire half-adder (XOR+AND)", "pt-BR")).toMatch(/meio-somador/i);
    const rv = achievementCopy("rv_builder", "pt-BR", { title: "x", blurb: "y" });
    expect(rv.blurb).toMatch(/esqueleto/i);
    expect(rv.blurb).not.toMatch(/scaffold/i);
    const g1 = achievementCopy("gate1_clear", "pt-BR", { title: "x", blurb: "y" });
    expect(g1.title).toMatch(/Fundição|Gate 1/i);
    expect(g1.blurb).toMatch(/chefe/i);
    expect(t("home.certSpineBlurb", "en")).toMatch(/half-adder/i);
  });
});

import { describe, expect, it } from "vitest";
import { placeWhatCopy } from "./placeTokenCopy";
import { pocketModuleCopy } from "./ownershipCopy";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";

describe("CMOS Design place token + ALU ownership carry dual PT", () => {
  it("open Design becomes Desenho", () => {
    const s = placeWhatCopy(
      "CMOS inverter path ready — open Design for pMOS/nMOS",
      "pt-BR",
    );
    expect(s).toMatch(/Desenho/i);
    expect(s).not.toMatch(/\bDesign\b/);
    expect(
      placeWhatCopy("CMOS inverter path ready — open Design for pMOS/nMOS", "en"),
    ).toMatch(/Design/);
  });

  it("alu_bit ownership blurb dual carry", () => {
    const m = pocketModuleCopy("alu_bit", "pt-BR", {
      title: "1-bit ALU slice",
      blurb: "Sum and carry — arithmetic starts.",
    });
    expect(m.blurb.toLowerCase()).toMatch(/carry\/vai-um|vai-um/);
    expect(m.blurb.toLowerCase()).toMatch(/soma/);
  });

  it("design tab chrome is Desenho", () => {
    expect(t("tab.design", "pt-BR")).toMatch(/^Desenho$/i);
    expect(t("aria.designPanel", "pt-BR")).toMatch(/^Desenho$/i);
    expect(t("empty.designBody", "pt-BR")).toMatch(/^Desenho /);
    expect(t("empty.designBody", "pt-BR")).not.toMatch(/^Design /);
    expect(t("tab.design", "en")).toMatch(/Design/i);
    expect(
      coachToastCopy("CMOS inverter path ready — open Design for pMOS/nMOS", "pt-BR"),
    ).toMatch(/Desenho/i);
    expect(
      coachToastCopy("CMOS inverter path ready — open Design for pMOS/nMOS", "pt-BR"),
    ).not.toMatch(/\bDesign\b/);
  });
});

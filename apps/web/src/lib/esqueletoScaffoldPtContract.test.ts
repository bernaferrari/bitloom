import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { blueprintCopy } from "./blueprintCopy";
import { supportFaqItems } from "./supportFaq";

describe("scaffold chrome uses esqueleto/eixo not andaime/espinha", () => {
  it("i18n track + status labels", () => {
    expect(t("status.scaffoldLabel", "pt-BR")).toMatch(/Esqueleto/i);
    expect(t("status.scaffoldLabel", "pt-BR")).not.toMatch(/andaime/i);
    expect(t("track.build", "pt-BR")).toMatch(/esqueleto/i);
    expect(t("track.build", "pt-BR")).not.toMatch(/andaime/i);
    expect(t("status.scaffoldLabel", "en")).toMatch(/Lab frame|Scaffold|scaffold/i);
  });

  it("blueprint RV build + FAQ MIT loop", () => {
    const bp = blueprintCopy("sf.rv32i-build", "pt-BR", {
      prompt: "Scaffold PC→IMEM…",
      hint: "x",
    });
    expect(bp.prompt).toMatch(/Esqueleto PC|esqueleto PC/i);
    expect(bp.prompt).not.toMatch(/Andaime|andaime/i);
    const faq = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(faq).toMatch(/esqueleto|eixo|fios/i);
    expect(faq).not.toMatch(/andaime/i);
  });
});

import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("depot SUPPORT_FAQ.pt-BR stranger chrome", () => {
  it("uses Início/Ajustes and frames softlock with trava", () => {
    expect(t("home.support", "pt-BR")).toMatch(/Suporte|Início/i);
    expect(t("settings.support", "pt-BR")).toMatch(/Suporte|Ajustes/i);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar respostas|Mostrar/i);
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(pt.toLowerCase()).toMatch(/trava/);
    expect(pt).not.toMatch(/\bHome\b/);
    expect(pt).not.toMatch(/\bSettings\b/);
  });
});

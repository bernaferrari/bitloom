import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Support FAQ depot + home tips stay linked", () => {
  it("EN/pt-BR FAQ markdown and home tips point at in-app Support", () => {
    const en = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(en).toMatch(/Support FAQ|Settings|Home|board/i);
    expect(pt).toMatch(/Suporte|Ajustes|Início|placa/i);
    expect(t("home.crashTipSupport", "en")).toMatch(/^Open recovery help$/i);
    expect(t("home.loopTipSupport", "en")).toMatch(/^Open MIT loop help$/i);
    expect(t("home.crashTipSupport", "pt-BR")).toMatch(/^Abrir ajuda de recuperação$/i);
    expect(t("home.loopTipSupport", "pt-BR")).toMatch(/^Abrir ajuda do loop MIT$/i);
  });
});

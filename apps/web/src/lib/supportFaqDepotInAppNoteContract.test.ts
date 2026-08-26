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
    expect(en).toMatch(/Support FAQ|Settings|Home|Living Device/i);
    expect(pt).toMatch(/Suporte|Ajustes|Início|Dispositivo Vivo/i);
    expect(t("home.crashTip", "en")).toMatch(/Support FAQ/i);
    expect(t("home.loopTipBlurb", "en")).toMatch(/Support FAQ/i);
    expect(t("home.crashTip", "pt-BR")).toMatch(/Suporte/i);
    expect(t("home.loopTipBlurb", "pt-BR")).toMatch(/Suporte/i);
  });
});

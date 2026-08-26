import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Steam store + FAQ factory pitch", () => {
  it("sells Signal Foundry factory loop, not bare Logisim clone", () => {
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip/);
    expect(t("status.foundryFloorFail", "en")).toMatch(/chip floor/i);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Living Device|Demand/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|demanda/i);
    const faq = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const faqPt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(faq).toMatch(/Living Device|Make Chip|Demand Dial/);
    expect(faqPt).toMatch(/Dispositivo Vivo|Make Chip|demanda/);
    expect(faq).not.toMatch(/Circuit Studio/);
  });
});

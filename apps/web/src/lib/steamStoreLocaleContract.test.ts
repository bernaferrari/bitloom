import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { supportFaqItems } from "./supportFaq";
import { t } from "./i18n";

describe("steam store + FAQ locale pack", () => {
  it("ships EN+pt-BR store drafts and FAQs without fake AppID claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.body", "en")).toMatch(/Predict|build|circuit|Living Device/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Preveja|prever|Dispositivo Vivo|circuitos/i);
    const faqEn = supportFaqItems("en");
    const faqPt = supportFaqItems("pt-BR");
    expect(faqPt.length).toBe(faqEn.length);
    expect(faqPt.map((x) => x.a).join("\n")).toMatch(/backup|Backup|progresso/i);
  });
});

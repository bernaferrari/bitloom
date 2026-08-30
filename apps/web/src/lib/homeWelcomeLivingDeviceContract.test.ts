import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = ["home.lede", "home.feat2t", "home.feat2b", "welcome.enter"] as const;

describe("home + welcome copy orients first contact", () => {
  it("keeps Make Chip honesty in context and leaves CTAs concise", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(/Living Device|Signal Foundry/i);
      expect(pt, k).toMatch(/Dispositivo Vivo|Signal Foundry/i);
    }
    expect(t("home.hero2", "en")).toMatch(/Build.+test.+Make Chip.+scale/i);
    expect(t("home.hero2", "pt-BR")).toMatch(/Monte.+teste.+Make Chip.+escalar/i);
    expect(t("home.how3", "en")).toMatch(/Make Chip.+stamp.+scale/i);
    expect(t("home.how3", "pt-BR")).toMatch(/Make Chip.+carimbe.+escalar/i);
    expect(t("home.lede", "en")).toMatch(/Predict|stamp|Living Device/i);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/Start Certification.+First light/i);
    expect(t("welcome.startCert", "en")).toBe("Start certification");
    expect(t("welcome.startCert", "pt-BR")).toBe("Começar certificação");
    expect(t("welcome.browse", "en")).toBe("Explore home");
    expect(t("welcome.browse", "pt-BR")).toBe("Explorar o Início");
  });
});

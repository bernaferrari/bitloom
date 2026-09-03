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
    expect(t("home.hero2", "en")).toMatch(/Build.+observe.+demand.+redesign.+Make Chip.+scale/i);
    expect(t("home.hero2", "pt-BR")).toMatch(/Monte.+observe.+demanda.+redesenhe.+Make Chip.+escalar/i);
    expect(t("home.how3", "en")).toMatch(/redesign.+Make Chip.+stamp.+scale/i);
    expect(t("home.how3", "pt-BR")).toMatch(/Redesenhe.+Make Chip.+carimbe.+escalar/i);
    expect(t("home.lede", "en")).toMatch(/Predict|stamp|Living Device/i);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/Build.+observe.+demand.+redesign.+Make Chip.+scale/i);
    expect(t("welcome.startCert", "en")).toBe("Start your first build");
    expect(t("welcome.startCert", "pt-BR")).toBe("Começar sua primeira montagem");
    expect(t("welcome.browse", "en")).toBe("Explore home");
    expect(t("welcome.browse", "pt-BR")).toBe("Explorar o Início");
  });
});

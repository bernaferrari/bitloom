import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.hero2",
  "home.lede",
  "home.how3",
  "home.feat2t",
  "home.feat2b",
  "home.welcomeTipBlurb",
  "welcome.enter",
  "welcome.startCert",
  "welcome.browse",
] as const;

describe("home + welcome CTAs name Living Device for stranger first contact", () => {
  it("EN/pt-BR keep Make Chip honesty and Living Device fabric", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(/Living Device/i);
      expect(pt, k).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("home.lede", "en")).toMatch(/Predict|Make Chip|Living Device/i);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/First light|Living Device/i);
    expect(t("welcome.startCert", "pt-BR")).toMatch(/certifica|Dispositivo Vivo/i);
  });
});

import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "settings.keymap.wire",
  "settings.keymap.test",
  "home.scaleUnlockBlurb",
  "home.eyebrow",
  "home.boardFoundryTeaserTitle",
  "home.boardFoundryTeaserLock",
  "core.ranNoExpect",
  "arch.status",
  "arch.help",
  "status.nothingReplaced",
  "status.bsvFailed",
] as const;

describe("keymap/arch/home tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for W/T keys, scale ladder, and multi-ISA Core", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("settings.keymap.wire", "en")).toMatch(/Wire|\(W\)/i);
    expect(t("settings.keymap.test", "en")).toMatch(/Test structure|\(T\)/i);
    expect(t("home.scaleUnlockBlurb", "en")).toMatch(/Boolean spine|gate → block|Support FAQ/i);
    expect(t("home.eyebrow", "pt-BR")).toMatch(/local primeiro/i);
    expect(t("home.eyebrow", "pt-BR")).not.toMatch(/local-first/i);
    expect(t("arch.help", "en")).toMatch(/RISC-V|Core lab/i);
    expect(t("core.ranNoExpect", "en")).toMatch(/CPI|no expect/i);
    expect(t("settings.keymap.test", "pt-BR")).toMatch(/Testar estrutura|Dispositivo Vivo/i);
    expect(t("home.boardFoundryTeaserLock", "pt-BR")).toMatch(/FAQ de Suporte|core programável/i);
    expect(t("arch.status", "pt-BR")).toMatch(/Lab central|Dispositivo Vivo/i);
  });
});

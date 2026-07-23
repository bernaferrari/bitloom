import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("settings keymap factory loop labels", () => {
  it("Run/Wire(/Test) keymap rows name Living Device or chip ports", () => {
    expect(t("settings.keymap.run", "en")).toMatch(/Living Device|Run sim|\(R\)/i);
    expect(t("settings.keymap.run", "pt-BR")).toMatch(/Dispositivo Vivo|Rodar|\(R\)/i);
    expect(t("settings.keymap.wire", "en")).toMatch(/Wire|chip ports|\(W\)/i);
    expect(t("settings.keymap.wire", "pt-BR")).toMatch(/chip|pinos|\(W\)/i);
    // test key optional
    const testEn = t("settings.keymap.test" as any, "en");
    if (testEn && testEn !== "settings.keymap.test") {
      expect(testEn).toMatch(/Living Device|Test/i);
    }
  });
});

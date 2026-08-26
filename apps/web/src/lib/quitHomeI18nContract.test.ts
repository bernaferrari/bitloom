import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("quit-to-home confirm i18n", () => {
  it("resolves quit prompt and cancel in EN and pt-BR", () => {
    expect(t("cta.quitHomeConfirm", "en")).not.toBe("cta.quitHomeConfirm");
    expect(t("cta.cancel", "en")).not.toBe("cta.cancel");
    expect(t("cta.quitHomeConfirm", "pt-BR")).toMatch(/Sair do studio para o Início\?/);
    expect(t("cta.cancel", "pt-BR")).toContain("Cancelar");
  });
});

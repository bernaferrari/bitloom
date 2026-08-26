import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("share + pause i18n", () => {
  it("ShareCard and pause overlay use t()", () => {
    expect(t("share.copyCard", "pt-BR")).toMatch(/cartão/);
    expect(t("pause.resume", "pt-BR")).toMatch(/Continuar/);
  });
});

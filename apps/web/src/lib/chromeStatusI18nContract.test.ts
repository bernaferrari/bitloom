import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("chrome status i18n batch", () => {
  it("common chrome statuses use t()", () => {
    expect(t("status.grouped", "en")).not.toBe("status.grouped");
    expect(t("status.grouped", "pt-BR")).toMatch(/Agrupado/);
    expect(t("status.keyboardHelp", "pt-BR")).toMatch(/teclado/);
  });
});

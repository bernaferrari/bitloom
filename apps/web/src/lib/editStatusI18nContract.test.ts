import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("edit status chrome i18n", () => {
  it("common edit statuses and flip titles use t()", () => {
    expect(t("status.deleted", "en")).not.toBe("status.deleted");
    expect(t("status.deleted", "pt-BR")).toMatch(/Apagado/);
    expect(t("status.fitToView", "pt-BR")).toMatch(/vista/);
  });
});

import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("select/export status i18n", () => {
  it("selection prompts and export statuses use t()", () => {
    expect(t("status.selectPartFirst", "pt-BR")).toMatch(/Selecione/);
    expect(t("status.ungrouped", "pt-BR")).toMatch(/Desagrupado/);
  });
});

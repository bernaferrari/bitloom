import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("selection + layers + history i18n", () => {
  it("selection toolbar and layer/history panels use t()", () => {
    expect(t("sel.duplicate", "pt-BR")).toMatch(/Duplicar/);
    expect(t("layers.title", "pt-BR")).toMatch(/Andares/);
  });
});

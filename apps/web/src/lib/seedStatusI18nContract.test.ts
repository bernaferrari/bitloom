import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("seed/module status i18n", () => {
  it("pt-BR seed strings teach rebuild", () => {
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Seed|restaurado|remonte/i);
    expect(t("status.hierarchyFoldHint", "pt-BR")).toMatch(/Make Chip|hierarquia|recorte/i);
    expect(t("status.ready", "pt-BR")).toMatch(/Pronto/);
  });
});

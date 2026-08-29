import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("palette operational copy", () => {
  it("keeps search and family headers concise in both locales", () => {
    expect(t("palette.search", "en")).toBe("Search components…");
    expect(t("palette.search", "pt-BR")).toBe("Buscar componentes…");
    expect([
      "I/O",
      "Debug",
      "Gates",
      "Code",
      "Sequential",
      "Wiring",
      "Memory",
      "Routing",
      "Other",
    ]).toEqual([
      t("palette.io", "en"),
      t("palette.debug", "en"),
      t("palette.gates", "en"),
      t("palette.hdl", "en"),
      t("palette.sequential", "en"),
      t("palette.wiring", "en"),
      t("palette.memory", "en"),
      t("palette.plexers", "en"),
      t("palette.other", "en"),
    ]);
    expect([
      "E/S",
      "Debug",
      "Portas",
      "Código",
      "Sequencial",
      "Fiação",
      "Memória",
      "Roteamento",
      "Outros",
    ]).toEqual([
      t("palette.io", "pt-BR"),
      t("palette.debug", "pt-BR"),
      t("palette.gates", "pt-BR"),
      t("palette.hdl", "pt-BR"),
      t("palette.sequential", "pt-BR"),
      t("palette.wiring", "pt-BR"),
      t("palette.memory", "pt-BR"),
      t("palette.plexers", "pt-BR"),
      t("palette.other", "pt-BR"),
    ]);
  });
});

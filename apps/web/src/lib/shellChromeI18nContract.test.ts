import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("shell chrome i18n", () => {
  it("home/command palette/project empty/canvas aria + placeholders", () => {

    expect(t("project.notFound", "pt-BR")).toMatch(/Projeto|Project/i);
    expect(t("shell.searchActions", "pt-BR")).toMatch(/Buscar|Search/i);
  });

  it("keeps navigation labels localized and command-palette ARIA concise", () => {
    for (const key of [
      "shell.homeAria",
      "shell.analytics",
      "shell.commandPaletteAria",
      "shell.searchActions",
    ] as const) {
      expect(t(key, "en"), key).not.toBe(key);
      expect(t(key, "pt-BR"), key).not.toBe(key);
    }
    expect(t("shell.commandPaletteAria", "en")).toBe("Command palette");
    expect(t("shell.commandPaletteAria", "pt-BR")).toBe("Paleta de comandos");
    expect(t("shell.homeAria", "en")).toMatch(/Signal Foundry|home/i);
    expect(t("shell.analytics", "pt-BR")).toMatch(/Análises|analises/i);
  });
});

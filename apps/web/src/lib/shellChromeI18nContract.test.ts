import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("shell chrome i18n", () => {
  it("home/command palette/project empty/canvas aria + placeholders", () => {

    expect(t("project.notFound", "pt-BR")).toMatch(/Projeto|Project/i);
    expect(t("shell.searchActions", "pt-BR")).toMatch(/Buscar|Search/i);
  });

  it("shell nav chrome anchors Living Device EN+pt-BR", () => {
    for (const key of [
      "shell.homeAria",
      "shell.analytics",
      "shell.commandPaletteAria",
      "shell.searchActions",
    ] as const) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("shell.homeAria", "en")).toMatch(/Signal Foundry|home/i);
    expect(t("shell.analytics", "pt-BR")).toMatch(/Análises|analises/i);
  });
});

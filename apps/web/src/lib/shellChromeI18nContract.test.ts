import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../App.tsx"), "utf8");
const page = readFileSync(join(here, "../pages/ProjectPage.tsx"), "utf8");
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");
const studio = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("shell chrome i18n", () => {
  it("home/command palette/project empty/canvas aria + placeholders", () => {
    expect(app).toMatch(/shell\.homeAria|shell\.commandPaletteAria/);
    expect(app).toMatch(/shell\.searchActions/);
    expect(page).toMatch(/project\.notFound|project\.noActiveCircuit/);
    expect(canvas).toMatch(/canvas\.editorToolsAria|canvas\.paletteAria/);
    expect(studio).toMatch(/versions\.namePlaceholder|layers\.namePlaceholder/);
    expect(app).not.toMatch(/aria-label="Command palette"/);
    expect(page).not.toMatch(/>Project not found</);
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

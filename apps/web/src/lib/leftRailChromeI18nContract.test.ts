
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const theme = readFileSync(join(here, "../components/ThemeToggle.tsx"), "utf8");

describe("left rail + theme/share chrome i18n", () => {
  it("shapes/layers/history and theme/share use t()", () => {
    expect(app).toMatch(/\["assets", "rail\.shapes"\]/);
    expect(app).toMatch(/\["layers", "rail\.layers"\]/);
    expect(app).toMatch(/\["versions", "rail\.history"\]/);
    expect(app).toMatch(/t\("chrome\.share", localeId\(\)\)/);
    expect(theme).toMatch(/chrome\.theme/);
    expect(t("rail.shapes", "pt-BR")).toMatch(/Formas/);
    expect(t("chrome.theme", "pt-BR")).toMatch(/Tema/);
    expect(app).toMatch(/t\("palette\.gates", localeId\(\)\)/);
    expect(t("palette.debug", "pt-BR")).toMatch(/Kit de debug|Kit debug/);
    expect(t("palette.gates", "pt-BR")).toMatch(/Portas/);
  });
});

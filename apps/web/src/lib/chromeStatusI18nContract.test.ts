
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("chrome status i18n batch", () => {
  it("common chrome statuses use t()", () => {
    expect(app).toMatch(/t\("status\.grouped", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.keyboardHelp", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.certCompletePath", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.coreLabRunFailed", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.blueprintSharper", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Grouped"\)/);
    expect(t("status.grouped", "pt-BR")).toMatch(/Agrupado/);
    expect(t("status.keyboardHelp", "pt-BR")).toMatch(/teclado/);
  });
});

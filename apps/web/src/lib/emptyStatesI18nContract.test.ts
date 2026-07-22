
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("empty-state chrome i18n", () => {
  it("design/board empties use t()", () => {
    expect(app).toMatch(/t\("empty\.noSelection", localeId\(\)\)/);
    expect(app).toMatch(/t\("empty\.designBody", localeId\(\)\)/);
    expect(app).toMatch(/t\("empty\.noShapes", localeId\(\)\)/);
    expect(app).toMatch(/t\("empty\.boardEmpty", localeId\(\)\)/);
    expect(app).toMatch(/data-design-empty/);
    expect(t("empty.noSelection", "pt-BR")).toMatch(/Nada selecionado/);
    expect(t("empty.newBoard", "pt-BR")).toMatch(/Nova placa/);
  });
});

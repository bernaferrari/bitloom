
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("research + arch chrome i18n", () => {
  it("panel titles and help use t()", () => {
    expect(app).toMatch(/t\("research\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("research\.help", localeId\(\)\)/);
    expect(app).toMatch(/t\("arch\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("arch\.help", localeId\(\)\)/);
    expect(app).toMatch(/data-research-panel/);
    expect(app).toMatch(/data-arch-panel/);
    expect(t("research.title", "pt-BR")).toMatch(/pesquisa/);
    expect(t("arch.title", "pt-BR")).toMatch(/arquitetura/i);
  });
});

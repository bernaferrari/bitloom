
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Why panel i18n", () => {
  it("causal why chrome uses t()", () => {
    expect(app).toMatch(/t\("why\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("why\.empty", localeId\(\)\)/);
    expect(app).toMatch(/t\("why\.runExplain", localeId\(\)\)/);
    expect(app).toMatch(/t\("why\.summary", localeId\(\)\)/);
    expect(t("why.title", "pt-BR")).toMatch(/Por quê/);
    expect(t("why.empty", "pt-BR")).toMatch(/sondas/);
  });
});

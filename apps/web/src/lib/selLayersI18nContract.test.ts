
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("selection + layers + history i18n", () => {
  it("selection toolbar and layer/history panels use t()", () => {
    expect(app).toMatch(/t\("sel\.actions", localeId\(\)\)/);
    expect(app).toMatch(/t\("sel\.duplicate", localeId\(\)\)/);
    expect(app).toMatch(/t\("layers\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("layers\.help", localeId\(\)\)/);
    expect(app).toMatch(/t\("history\.title", localeId\(\)\)/);
    expect(app).toMatch(/data-layer-stack/);
    expect(app).toMatch(/data-history-panel/);
    expect(t("sel.duplicate", "pt-BR")).toMatch(/Duplicar/);
    expect(t("layers.title", "pt-BR")).toMatch(/Andares/);
  });
});


import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("template status complete i18n", () => {
  it("no raw setStatus(`...`) templates remain; core keys present", () => {
    expect(app).not.toMatch(/setStatus\(`[^`]+`\)/);
    expect(app).toMatch(/t\("status\.coreLabPassCpi", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.rotated", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.nextMissionKept", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.logisimImportFailed", localeId\(\)\)/);
    expect(t("status.coreLabPassX5", "pt-BR")).toMatch(/Lab central OK|Core lab/i);
    expect(t("status.coreLabPassX5", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.grewTo", "pt-BR")).toMatch(/Cresceu/);
  });
});
